/**
 * ShramShield AI - Deterministic Wage Calculation Service
 * Phase 5.1: Deterministic Wage Calculation Engine
 *
 * Implements transparent, pure integer paise arithmetic for:
 * 1. Daily rate agreements (present, half-day, overtime-only)
 * 2. Hourly rate agreements (regular hours + overtime)
 * 3. Monthly salary agreements (full month and documented calendar proration)
 * 4. Piece-rate agreements (completed work units x per-unit rate)
 *
 * Zero LLM / GenAI dependency for financial arithmetic.
 */

import {
  employmentRepository,
  attendanceRepository,
  paymentRepository,
} from '../repositories/firestore.repository';
import {
  paiseToRupees,
  formatPaiseAsRupees,
  isValidISODate,
} from '../types/schema.types';
import {
  WageCalculationQuery,
  WageCalculationResult,
  DailyLogItem,
  PaymentLogItem,
  AttendanceSummary,
  WageBreakdown,
  CalculationPeriod,
  SourceRecordIds,
  DataSufficiency,
} from '../types/wageCalculation.types';

export interface ClassifiedPayment {
  isPromised: boolean;
  isReceived: boolean;
  amountPaidPaise: number;
  pendingAmountPaise: number;
  deductionsPaise: number;
}

/**
 * Shared deterministic payment classification rule used by both the wage engine
 * and dashboard summaries. Promised, pending, delayed, defaulted, or unpaid records
 * are NEVER counted as received wages.
 */
export function classifyPaymentRecord(payment: {
  isPromisedPayment?: boolean;
  paymentStatus?: string;
  paymentMode?: string;
  amountPaidPaise?: number;
  amountDuePaise?: number;
  deductionsPaise?: number;
}): ClassifiedPayment {
  const isPromised =
    payment.isPromisedPayment === true ||
    payment.paymentStatus === 'pending' ||
    payment.paymentStatus === 'delayed' ||
    payment.paymentStatus === 'defaulted' ||
    payment.paymentMode === 'unpaid';

  const isReceived =
    !isPromised && (payment.paymentStatus === 'full' || payment.paymentStatus === 'partial');

  const amountPaidPaise =
    typeof payment.amountPaidPaise === 'number' && payment.amountPaidPaise >= 0
      ? payment.amountPaidPaise
      : 0;

  const amountDuePaise =
    typeof payment.amountDuePaise === 'number' && payment.amountDuePaise >= 0
      ? payment.amountDuePaise
      : 0;

  const pendingAmountPaise = isReceived
    ? 0
    : amountPaidPaise > 0
      ? amountPaidPaise
      : amountDuePaise;

  const deductionsPaise =
    typeof payment.deductionsPaise === 'number' && payment.deductionsPaise > 0
      ? payment.deductionsPaise
      : 0;

  return {
    isPromised,
    isReceived,
    amountPaidPaise,
    pendingAmountPaise,
    deductionsPaise,
  };
}

export class WageCalculationService {
  /**
   * Deterministically calculates expected wages, recorded deductions, actual payments,
   * and outstanding balances for an authenticated worker's employment agreement.
   */
  public async calculateWages(
    workerUid: string,
    query: WageCalculationQuery
  ): Promise<WageCalculationResult> {
    const cleanUid = workerUid?.trim();
    if (!cleanUid) {
      throw new Error('Authenticated worker UID is required');
    }

    if (!query.employmentId || typeof query.employmentId !== 'string') {
      throw new Error('Valid employment agreement ID is required');
    }

    const cleanEmpId = query.employmentId.trim();

    // 1. Ownership & Employment Record Retrieval
    const employment = await employmentRepository.getById(cleanUid, cleanEmpId);
    if (!employment) {
      throw new Error(`Employment agreement with ID ${cleanEmpId} was not found or does not belong to this worker.`);
    }

    const warnings: string[] = [];
    const limitations: string[] = [
      'Deterministic calculation is derived strictly from worker-confirmed employment terms, attendance, and recorded payments.',
      'Promised, pending, or defaulted payments do not reduce the worker\'s outstanding balance or constitute legal settlement.',
      'This calculation does not automatically establish legal entitlements or statutory enforcement orders.',
    ];

    // Validate wage rate
    if (!employment.agreedRatePaise || typeof employment.agreedRatePaise !== 'number' || employment.agreedRatePaise <= 0) {
      warnings.push('Employment agreement has no valid positive agreed wage rate specified.');
    }

    const wageType = employment.wageType;
    const agreedRatePaise = employment.agreedRatePaise || 0;
    const overtimeRatePaise = typeof employment.overtimeRatePaise === 'number' && employment.overtimeRatePaise > 0
      ? employment.overtimeRatePaise
      : null;
    const standardHoursPerDay = employment.standardHoursPerDay || 8;

    // 2. Query Attendance Records for Worker & Employment
    const allAttendance = await attendanceRepository.list(cleanUid, { limit: 100 });
    const empAttendance = allAttendance.items.filter((item) => item.employmentId === cleanEmpId);

    // 3. Query Payment Records for Worker & Employment
    const allPayments = await paymentRepository.list(cleanUid, { limit: 100 });
    const empPayments = allPayments.items.filter((item) => item.employmentId === cleanEmpId);

    // 4. Date Range Filtering & Normalization
    let effectiveStartDate = query.startDate?.trim();
    let effectiveEndDate = query.endDate?.trim();

    if (effectiveStartDate && !isValidISODate(effectiveStartDate)) {
      throw new Error('startDate must follow YYYY-MM-DD format if provided');
    }
    if (effectiveEndDate && !isValidISODate(effectiveEndDate)) {
      throw new Error('endDate must follow YYYY-MM-DD format if provided');
    }

    // Default dates if not supplied
    if (!effectiveStartDate) {
      if (empAttendance.length > 0) {
        const dates = empAttendance.map((a) => a.workDate).sort();
        effectiveStartDate = dates[0];
      } else {
        effectiveStartDate = employment.startDate;
      }
    }

    if (!effectiveEndDate) {
      if (empAttendance.length > 0) {
        const dates = empAttendance.map((a) => a.workDate).sort();
        effectiveEndDate = dates[dates.length - 1];
      } else {
        effectiveEndDate = new Date().toISOString().split('T')[0];
      }
    }

    if (effectiveStartDate > effectiveEndDate) {
      throw new Error(`startDate (${effectiveStartDate}) cannot be later than endDate (${effectiveEndDate})`);
    }

    const startDateObj = new Date(effectiveStartDate);
    const endDateObj = new Date(effectiveEndDate);
    const daysInPeriod = Math.round((endDateObj.getTime() - startDateObj.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    const period: CalculationPeriod = {
      startDate: effectiveStartDate,
      endDate: effectiveEndDate,
      daysInPeriod,
      isFullEmploymentPeriod: !query.startDate && !query.endDate,
    };

    // Filter records by date window
    const filteredAttendance = empAttendance.filter((a) => {
      return a.workDate >= effectiveStartDate! && a.workDate <= effectiveEndDate!;
    });

    // Sort attendance chronologically, then by createdAt ascending so original is kept and later duplicates excluded
    filteredAttendance.sort((a, b) => {
      if (a.workDate !== b.workDate) return a.workDate.localeCompare(b.workDate);
      return (a.createdAt || '').localeCompare(b.createdAt || '');
    });

    // 5. Deduplicate Attendance Records by workDate (Prevent Double-Counting)
    const seenDates = new Map<string, typeof filteredAttendance[0]>();
    const excludedAttendanceIds: string[] = [];

    for (const record of filteredAttendance) {
      if (!seenDates.has(record.workDate)) {
        seenDates.set(record.workDate, record);
      } else {
        excludedAttendanceIds.push(record.id);
        warnings.push(
          `Duplicate attendance entry detected for date ${record.workDate} (ID: ${record.id}). Secondary entry excluded from calculation.`
        );
      }
    }

    const uniqueAttendance = Array.from(seenDates.values());

    // 6. Process Attendance & Calculate Base and Overtime Wages
    const dailyLogs: DailyLogItem[] = [];
    const usedAttendanceIds: string[] = [];

    let attendanceBaseWagesPaise = 0;
    let attendanceOvertimeWagesPaise = 0;
    let attendanceDeductionsPaise = 0;

    let totalDaysPresent = 0;
    let totalHalfDays = 0;
    let totalOvertimeOnlyDays = 0;
    let totalDaysAbsent = 0;
    let totalDaysHoliday = 0;
    let totalRegularHours = 0;
    let totalOvertimeHours = 0;
    let totalUnitsCompleted = 0;

    for (const record of uniqueAttendance) {
      usedAttendanceIds.push(record.id);

      const regularHours = typeof record.regularHours === 'number' && record.regularHours >= 0 ? record.regularHours : 0;
      const overtimeHours = typeof record.overtimeHours === 'number' && record.overtimeHours >= 0 ? record.overtimeHours : 0;
      const dayDeductions = typeof record.deductionsPaise === 'number' && record.deductionsPaise > 0 ? record.deductionsPaise : 0;
      const isOvertimeOnly = record.status === 'overtime_only' || (regularHours === 0 && overtimeHours > 0);

      let dayBaseWage = 0;
      let dayOtWage = 0;

      totalRegularHours += regularHours;
      totalOvertimeHours += overtimeHours;
      attendanceDeductionsPaise += dayDeductions;

      switch (record.status) {
        case 'present':
          totalDaysPresent++;
          break;
        case 'half_day':
          totalHalfDays++;
          break;
        case 'overtime_only':
          totalOvertimeOnlyDays++;
          break;
        case 'absent':
          totalDaysAbsent++;
          break;
        case 'holiday':
          totalDaysHoliday++;
          break;
        default:
          if (isOvertimeOnly) totalOvertimeOnlyDays++;
          else if (regularHours > 0) totalDaysPresent++;
          break;
      }

      // Calculation per Wage Type
      if (wageType === 'daily') {
        if (record.status === 'half_day') {
          dayBaseWage = Math.round(agreedRatePaise / 2);
        } else if (isOvertimeOnly || record.status === 'absent' || record.status === 'holiday') {
          dayBaseWage = 0;
        } else {
          dayBaseWage = agreedRatePaise;
        }

        // Overtime for daily
        if (overtimeHours > 0) {
          if (overtimeRatePaise) {
            dayOtWage = Math.round(overtimeHours * overtimeRatePaise);
          } else {
            dayOtWage = 0;
            if (!warnings.some((w) => w.includes('no agreed overtime rate was specified'))) {
              warnings.push('Overtime hours were logged, but no agreed overtime rate was specified in the employment agreement. Overtime earnings deferred without inventing rates.');
            }
          }
        }
      } else if (wageType === 'hourly') {
        dayBaseWage = Math.round(regularHours * agreedRatePaise);

        // Overtime for hourly
        if (overtimeHours > 0) {
          if (overtimeRatePaise) {
            dayOtWage = Math.round(overtimeHours * overtimeRatePaise);
          } else {
            // Apply agreed base hourly rate (1x) with explicit disclosure
            dayOtWage = Math.round(overtimeHours * agreedRatePaise);
            if (!warnings.some((w) => w.includes('standard agreed hourly rate (1x'))) {
              warnings.push(`Overtime hours calculated at standard agreed hourly rate (1x: ${formatPaiseAsRupees(agreedRatePaise)}/hr) as no separate overtime rate was agreed.`);
            }
          }
        }
      } else if (wageType === 'piece_rate') {
        const units = typeof record.completedUnits === 'number' && record.completedUnits > 0 ? record.completedUnits : 0;
        if (units > 0) {
          totalUnitsCompleted += units;
          dayBaseWage = Math.round(units * agreedRatePaise);
        } else {
          dayBaseWage = 0;
          warnings.push(`Work record on ${record.workDate} has no completed work units recorded. Excluded from piece-rate earnings.`);
        }

        // Overtime for piece-rate
        if (overtimeHours > 0) {
          if (overtimeRatePaise) {
            dayOtWage = Math.round(overtimeHours * overtimeRatePaise);
          } else {
            dayOtWage = 0;
            if (!warnings.some((w) => w.includes('Piece-rate agreement compensates per completed unit'))) {
              warnings.push(`Piece-rate agreement compensates per completed unit (${employment.pieceRateUnit || 'units'}). Overtime hours (${overtimeHours}h) logged without a separate agreed overtime hourly rate.`);
            }
          }
        }
      } else if (wageType === 'monthly') {
        // Daily breakdown for monthly is informational; base monthly salary is computed below
        dayBaseWage = 0;
        if (overtimeHours > 0) {
          if (overtimeRatePaise) {
            dayOtWage = Math.round(overtimeHours * overtimeRatePaise);
          } else {
            dayOtWage = 0;
            if (!warnings.some((w) => w.includes('Monthly agreement logged overtime'))) {
              warnings.push('Monthly agreement logged overtime hours, but contains no agreed hourly overtime rate. Overtime amount excluded without inventing rates.');
            }
          }
        }
      }

      attendanceBaseWagesPaise += dayBaseWage;
      attendanceOvertimeWagesPaise += dayOtWage;

      const netDailyWagePaise = Math.max(0, dayBaseWage + dayOtWage - dayDeductions);

      dailyLogs.push({
        attendanceId: record.id,
        workDate: record.workDate,
        status: record.status,
        regularHours,
        overtimeHours,
        completedUnits: record.completedUnits,
        unitType: record.unitType || employment.pieceRateUnit,
        baseWagePaise: dayBaseWage,
        overtimeWagePaise: dayOtWage,
        deductionsPaise: dayDeductions,
        netDailyWagePaise,
        notes: record.notes,
        verificationStatus: record.verificationStatus,
        isOvertimeOnly,
      });
    }

    // 7. Special Monthly Agreement Base Wage Calculation
    let calculatedBaseWagesPaise = attendanceBaseWagesPaise;
    let calculatedOvertimeWagesPaise = attendanceOvertimeWagesPaise;

    if (wageType === 'monthly') {
      const startYear = startDateObj.getFullYear();
      const startMonth = startDateObj.getMonth();
      const totalDaysInMonth = new Date(startYear, startMonth + 1, 0).getDate();

      // Check if period matches a standard full calendar month (e.g. 1st to 28/30/31st)
      const isCalendarMonthStart = effectiveStartDate.endsWith('-01');
      const isCalendarMonthEnd = effectiveEndDate.endsWith(`-${String(totalDaysInMonth).padStart(2, '0')}`);
      const isFullMonth = isCalendarMonthStart && isCalendarMonthEnd && startDateObj.getMonth() === endDateObj.getMonth();

      if (isFullMonth) {
        if (totalDaysAbsent > 0) {
          const workedDays = Math.max(0, totalDaysInMonth - totalDaysAbsent);
          calculatedBaseWagesPaise = Math.round((agreedRatePaise / totalDaysInMonth) * workedDays);
          warnings.push(`Monthly salary prorated to ${workedDays}/${totalDaysInMonth} days due to ${totalDaysAbsent} recorded absence(s).`);
        } else {
          calculatedBaseWagesPaise = agreedRatePaise;
        }
      } else if (daysInPeriod < totalDaysInMonth) {
        // Partial month calculation window
        calculatedBaseWagesPaise = Math.round((agreedRatePaise / totalDaysInMonth) * daysInPeriod);
        warnings.push(`Monthly salary prorated for ${daysInPeriod}/${totalDaysInMonth} calendar days in requested period.`);
      } else {
        // Multi-month or default calculation
        const monthsCount = Math.max(1, Math.round(daysInPeriod / 30));
        calculatedBaseWagesPaise = agreedRatePaise * monthsCount;
      }
    }

    // 8. Process Payments & Reconcile Received vs Promised
    const filteredPayments = empPayments.filter((p) => {
      // Full employment calculation (no explicit start/end filter): include all payments
      // recorded for this employment agreement, including settlements made after the final
      // attendance date, without expanding daysInPeriod to unworked days.
      if (period.isFullEmploymentPeriod) {
        return true;
      }

      // Explicit date window: if payment specifies its covered wage period, match strictly on
      // period overlap (excludes unrelated periods while allowing post-period settlement dates).
      if (p.periodStartDate && p.periodEndDate) {
        return p.periodStartDate <= effectiveEndDate! && p.periodEndDate >= effectiveStartDate!;
      }

      const pDate = p.paymentDate;
      if (query.startDate && !query.endDate) {
        return pDate >= effectiveStartDate!;
      }
      return pDate >= effectiveStartDate! && pDate <= effectiveEndDate!;
    });

    filteredPayments.sort((a, b) => a.paymentDate.localeCompare(b.paymentDate));

    const paymentLogs: PaymentLogItem[] = [];
    const usedPaymentIds: string[] = [];

    let actualPaymentsPaise = 0;
    let pendingPaymentsPaise = 0;
    let paymentDeductionsPaise = 0;

    for (const payment of filteredPayments) {
      usedPaymentIds.push(payment.id);

      const classified = classifyPaymentRecord(payment);
      const { isPromised, isReceived, amountPaidPaise: amountPaid, pendingAmountPaise, deductionsPaise: deductions } = classified;

      if (isReceived) {
        actualPaymentsPaise += amountPaid;
      } else {
        pendingPaymentsPaise += pendingAmountPaise;
      }

      paymentDeductionsPaise += deductions;

      paymentLogs.push({
        paymentId: payment.id,
        paymentDate: payment.paymentDate,
        periodStartDate: payment.periodStartDate,
        periodEndDate: payment.periodEndDate,
        amountDuePaise: payment.amountDuePaise || 0,
        amountPaidPaise: amountPaid,
        deductionsPaise: deductions,
        deductionReason: payment.deductionReason,
        paymentMode: payment.paymentMode,
        paymentStatus: payment.paymentStatus,
        isReceived,
        isPromised,
        verificationStatus: payment.verificationStatus,
      });
    }

    // 9. Reconcile Gross, Deductions, Net, and Outstanding Balance
    const totalDeductionsPaise = attendanceDeductionsPaise + paymentDeductionsPaise;
    const grossWagesPaise = calculatedBaseWagesPaise + calculatedOvertimeWagesPaise;
    const expectedNetWagesPaise = Math.max(0, grossWagesPaise - totalDeductionsPaise);
    const outstandingBalancePaise = Math.max(0, expectedNetWagesPaise - actualPaymentsPaise);

    const breakdown: WageBreakdown = {
      baseWagesPaise: calculatedBaseWagesPaise,
      baseWagesRupees: paiseToRupees(calculatedBaseWagesPaise),
      overtimeWagesPaise: calculatedOvertimeWagesPaise,
      overtimeWagesRupees: paiseToRupees(calculatedOvertimeWagesPaise),
      grossWagesPaise,
      grossWagesRupees: paiseToRupees(grossWagesPaise),
      deductionsPaise: totalDeductionsPaise,
      deductionsRupees: paiseToRupees(totalDeductionsPaise),
      expectedNetWagesPaise,
      expectedNetWagesRupees: paiseToRupees(expectedNetWagesPaise),
      actualPaymentsPaise,
      actualPaymentsRupees: paiseToRupees(actualPaymentsPaise),
      pendingPaymentsPaise,
      pendingPaymentsRupees: paiseToRupees(pendingPaymentsPaise),
      outstandingBalancePaise,
      outstandingBalanceRupees: paiseToRupees(outstandingBalancePaise),
    };

    const attendanceSummary: AttendanceSummary = {
      totalDaysPresent,
      totalHalfDays,
      totalOvertimeOnlyDays,
      totalDaysAbsent,
      totalDaysHoliday,
      totalRegularHours,
      totalOvertimeHours,
      totalUnitsCompleted,
      unitType: employment.pieceRateUnit,
      duplicateRecordsSkipped: excludedAttendanceIds.length,
    };

    const sourceRecordIds: SourceRecordIds = {
      employmentId: cleanEmpId,
      attendanceIds: usedAttendanceIds,
      paymentIds: usedPaymentIds,
      excludedAttendanceIds,
    };

    // 10. Data Sufficiency Evaluation
    let dataSufficiency: DataSufficiency = 'sufficient';
    if (agreedRatePaise <= 0) {
      dataSufficiency = 'insufficient';
    } else if (wageType !== 'monthly' && uniqueAttendance.length === 0) {
      dataSufficiency = 'insufficient';
      warnings.push(`No attendance records found for ${wageType} wage calculation in period ${effectiveStartDate} to ${effectiveEndDate}.`);
    } else if (wageType === 'piece_rate' && totalUnitsCompleted === 0) {
      dataSufficiency = 'insufficient';
    } else if (warnings.length > 0) {
      dataSufficiency = 'partial';
    }

    return {
      workerUid: cleanUid,
      employmentId: cleanEmpId,
      employerName: employment.employerName,
      workplaceName: employment.workplaceName,
      occupation: employment.occupation,
      wageType,
      agreedRatePaise,
      agreedRateRupees: paiseToRupees(agreedRatePaise),
      overtimeRatePaise,
      overtimeRateRupees: overtimeRatePaise ? paiseToRupees(overtimeRatePaise) : null,
      standardHoursPerDay,
      pieceRateUnit: employment.pieceRateUnit,
      period,
      attendanceSummary,
      breakdown,
      itemizedLogs: {
        dailyLogs,
        paymentLogs,
      },
      sourceRecordIds,
      dataSufficiency,
      warnings,
      limitations,
      calculatedAt: new Date().toISOString(),
    };
  }
}

export const wageCalculationService = new WageCalculationService();
