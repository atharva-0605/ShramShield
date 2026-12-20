/**
 * ShramShield AI - Record Confirmation & Persistence Service
 * Phase 3.3: Worker Confirmation, Persistent Storage & Employment Management
 */

import { firebaseAdminService } from './firebaseAdmin.service';
import type { Transaction } from 'firebase-admin/firestore';
import {
  employmentRepository,
  attendanceRepository,
  paymentRepository,
  evidenceRepository,
} from '../repositories/firestore.repository';
import {
  EmploymentRecord,
  AttendanceRecord,
  PaymentRecord,
  isValidISODate,
} from '../types/schema.types';
import {
  BatchConfirmationRequest,
  BatchConfirmationResponse,
  RecordsSummaryResponse,
} from '../types/recordConfirmation.types';
import { classifyPaymentRecord } from './wageCalculation.service';

export class RecordConfirmationService {
  /**
   * Atomically validate, link, and persist confirmed employment, attendance, and payment records.
   */
  public async confirmAndPersistBatch(
    workerUid: string,
    request: BatchConfirmationRequest
  ): Promise<BatchConfirmationResponse> {
    if (!workerUid || typeof workerUid !== 'string' || !workerUid.trim()) {
      throw new Error('Worker authentication UID is required to persist records.');
    }

    const firestore = firebaseAdminService.getFirestore();
    const cleanUid = workerUid.trim();

    // 1. Atomic Idempotency Lock (prevents duplicate records on retries & concurrent submissions)
    const idempotencyKey = request.idempotencyKey?.trim() || null;
    const idempRef = idempotencyKey
      ? firestore.collection('workers').doc(cleanUid).collection('_idempotency').doc(idempotencyKey)
      : null;

    if (idempRef) {
      const lockOutcome = await firestore.runTransaction(async (tx: Transaction) => {
        const snap = await tx.get(idempRef);
        if (snap.exists) {
          const data = snap.data() as Record<string, unknown> | undefined;
          if (data?.status === 'completed' && data?.response) {
            return { state: 'completed' as const, response: data.response as BatchConfirmationResponse };
          }
          if (data?.savedRecords) {
            return { state: 'completed' as const, response: data as unknown as BatchConfirmationResponse };
          }
          if (data?.status === 'in_progress') {
            const startedAt = Date.parse(typeof data.startedAt === 'string' ? data.startedAt : '');
            if (!Number.isNaN(startedAt) && Date.now() - startedAt < 30_000) {
              return { state: 'in_progress' as const };
            }
          }
        }
        tx.set(idempRef, { status: 'in_progress', startedAt: new Date().toISOString() });
        return { state: 'acquired' as const };
      });

      if (lockOutcome.state === 'completed') {
        return {
          ...lockOutcome.response,
          isDuplicate: true,
          message: 'Records were previously confirmed and saved (duplicate submission prevented).',
        };
      }
      if (lockOutcome.state === 'in_progress') {
        throw new Error('This confirmation is already being saved. Please wait a moment without submitting again.');
      }
    }

    // 2. Validation: Ensure at least one record is provided
    if (!request.agreement && !request.attendance && !request.payment) {
      throw new Error('At least one confirmed record (agreement, attendance, or payment) must be provided.');
    }

    // 3. Validation: Prevent defaulting missing hours or wages to zero, while supporting valid overtime-only attendance
    if (request.attendance) {
      if (!request.attendance.workDate || !isValidISODate(request.attendance.workDate)) {
        throw new Error('Attendance work date is missing or invalid (YYYY-MM-DD required).');
      }
      const regHours = request.attendance.regularHours;
      const otHours = request.attendance.overtimeHours ?? 0;

      if (regHours === undefined || regHours === null || typeof regHours !== 'number' || Number.isNaN(regHours)) {
        throw new Error('Regular working hours must be explicitly specified.');
      }
      if (regHours < 0) {
        throw new Error('Regular working hours cannot be negative.');
      }
      if (typeof otHours !== 'number' || Number.isNaN(otHours) || otHours < 0) {
        throw new Error('Overtime hours cannot be negative.');
      }
      const isOvertimeOnly = regHours === 0 && otHours > 0;
      if (regHours === 0 && !isOvertimeOnly) {
        throw new Error('Attendance must specify positive regular hours or positive overtime hours.');
      }
      if (regHours > 24 || otHours > 24 || regHours + otHours > 24) {
        throw new Error('Total working hours (regular + overtime) cannot exceed 24 hours per day.');
      }
    }

    if (request.agreement) {
      if (!request.agreement.employerName || request.agreement.employerName.trim().length < 2) {
        throw new Error('Employer / contractor name is required (at least 2 characters).');
      }
      if (
        request.agreement.agreedRatePaise === undefined ||
        request.agreement.agreedRatePaise === null ||
        !Number.isInteger(request.agreement.agreedRatePaise) ||
        request.agreement.agreedRatePaise <= 0
      ) {
        throw new Error('Agreed wage rate must be explicitly specified and greater than zero.');
      }
      if (!request.agreement.startDate || !isValidISODate(request.agreement.startDate)) {
        throw new Error('Agreement start date is missing or invalid (YYYY-MM-DD required).');
      }
    }

    if (request.payment) {
      if (!request.payment.paymentDate || !isValidISODate(request.payment.paymentDate)) {
        throw new Error('Payment date is missing or invalid (YYYY-MM-DD required).');
      }
      if (request.payment.isPromisedPayment) {
        // Promised payment: wage is expected in the future, NOT received yet
        if (!request.payment.amountDuePaise || request.payment.amountDuePaise <= 0) {
          throw new Error('Promised payment amount must be greater than zero.');
        }
      } else {
        // Received payment
        if (
          request.payment.amountPaidPaise === undefined ||
          request.payment.amountPaidPaise === null ||
          request.payment.amountPaidPaise < 0
        ) {
          throw new Error('Amount received must be a non-negative amount in paise.');
        }
      }
    }

    // 4. Duplicate Attendance Check for same workDate and contractor
    if (request.attendance) {
      const existingAtt = await attendanceRepository.list(cleanUid, { limit: 50 });
      const duplicate = existingAtt.items.find(
        (att: AttendanceRecord) =>
          att.workDate === request.attendance!.workDate &&
          (att.contractorName?.trim().toLowerCase() === request.attendance!.contractorName?.trim().toLowerCase() ||
            (request.selectedEmploymentId && att.employmentId === request.selectedEmploymentId))
      );
      if (duplicate && !request.idempotencyKey) {
        throw new Error(
          `An attendance record for date ${request.attendance.workDate} already exists for this contractor. Edit the existing record instead of creating a duplicate.`
        );
      }
    }

    // 5. Fetch Worker Profile for default jurisdiction
    const profileSnap = await firestore.collection('workers').doc(cleanUid).get();
    const profileData = profileSnap.data() || {};
    const defaultState = profileData.state || 'Maharashtra';
    const defaultDistrict = profileData.district || 'Mumbai';

    const savedRecords: {
      employment?: EmploymentRecord;
      attendance?: AttendanceRecord;
      payment?: PaymentRecord;
    } = {};

    let effectiveEmploymentId: string | undefined = request.selectedEmploymentId || undefined;

    const sourceLabel =
      request.inputSource === 'voice_recording'
        ? 'Voice recording'
        : request.inputSource === 'audio_upload'
        ? 'Uploaded audio'
        : 'Manual text entry';

    try {
      // Step A: Save Employment Agreement if present
      if (request.agreement) {
        const savedEmployment = await employmentRepository.create(cleanUid, {
          employerName: request.agreement.employerName.trim(),
          employerPhone: request.agreement.employerPhone?.trim() || undefined,
          workplaceName: request.agreement.workplaceName?.trim() || 'General Work Site',
          workplaceState: request.agreement.workplaceState?.trim() || defaultState,
          workplaceDistrict: request.agreement.workplaceDistrict?.trim() || defaultDistrict,
          occupation: request.agreement.occupation?.trim() || profileData.occupation || 'General Worker',
          wageType: request.agreement.wageType || 'daily',
          agreedRatePaise: request.agreement.agreedRatePaise,
          standardHoursPerDay:
            typeof request.agreement.standardHoursPerDay === 'number' && request.agreement.standardHoursPerDay > 0
              ? request.agreement.standardHoursPerDay
              : undefined,
          overtimeRatePaise:
            typeof request.agreement.overtimeRatePaise === 'number' && request.agreement.overtimeRatePaise > 0
              ? request.agreement.overtimeRatePaise
              : undefined,
          pieceRateUnit: request.agreement.pieceRateUnit?.trim() || undefined,
          startDate: request.agreement.startDate,
          endDate: request.agreement.endDate || undefined,
          status: 'active',
          verificationStatus: 'worker_confirmed', // Kept strictly separate from inputSource
        });

        savedRecords.employment = savedEmployment;
        effectiveEmploymentId = savedEmployment.id;
      }

      // Step B: Save Attendance Record if present
      if (request.attendance) {
        const regHours = request.attendance.regularHours;
        const otHours = request.attendance.overtimeHours || 0;
        const inferredStatus =
          regHours === 0 && otHours > 0
            ? 'overtime_only'
            : regHours >= 8
            ? 'present'
            : 'half_day';

        const savedAttendance = await attendanceRepository.create(cleanUid, {
          employmentId: effectiveEmploymentId,
          workDate: request.attendance.workDate,
          regularHours: regHours,
          overtimeHours: otHours,
          status: request.attendance.status || inferredStatus,
          siteName: request.attendance.siteName?.trim() || undefined,
          contractorName: request.attendance.contractorName?.trim() || undefined,
          notes:
            request.attendance.notes?.trim() ||
            (request.originalTranscript ? `${sourceLabel}: "${request.originalTranscript}"` : undefined),
          verificationStatus: 'worker_confirmed',
        });

        savedRecords.attendance = savedAttendance;
      }

      // Step C: Save Payment Record if present
      if (request.payment) {
        const isPromised = Boolean(request.payment.isPromisedPayment);
        const paidPaise = isPromised ? 0 : request.payment.amountPaidPaise;
        const duePaise = request.payment.amountDuePaise || paidPaise;
        const payStatus = isPromised
          ? 'pending'
          : paidPaise >= duePaise
          ? 'full'
          : paidPaise > 0
          ? 'partial'
          : 'pending';

        const savedPayment = await paymentRepository.create(cleanUid, {
          employmentId: effectiveEmploymentId,
          paymentDate: request.payment.paymentDate,
          periodStartDate: request.payment.periodStartDate || request.payment.paymentDate,
          periodEndDate: request.payment.periodEndDate || request.payment.paymentDate,
          amountDuePaise: duePaise,
          amountPaidPaise: paidPaise,
          deductionsPaise: 0,
          deductionReason: undefined,
          paymentMode: isPromised ? 'unpaid' : (request.payment.paymentMode || 'cash'),
          paymentStatus: payStatus,
          payerName: request.payment.payerName?.trim() || undefined,
          isPromisedPayment: isPromised,
          notes:
            request.payment.notes?.trim() ||
            (request.originalTranscript ? `${sourceLabel}: "${request.originalTranscript}"` : undefined),
          transactionReference: isPromised ? 'PROMISED_WAGE' : undefined,
          verificationStatus: 'worker_confirmed',
        });

        savedRecords.payment = savedPayment;
      }

      const now = new Date().toISOString();
      const result: BatchConfirmationResponse = {
        success: true,
        message: 'Employment records confirmed and saved successfully.',
        savedRecords,
        confirmedAt: now,
      };

      // Step D: Mark Idempotency Key Completed
      if (idempRef) {
        await idempRef.set({
          status: 'completed',
          response: result,
          inputSource: request.inputSource || 'manual_text',
          savedAt: now,
        });
      }

      return result;
    } catch (persistErr) {
      if (idempRef) {
        await idempRef.delete().catch(() => {});
      }
      throw persistErr;
    }
  }

  /**
   * Retrieve aggregate summary of records for dashboard display.
   */
  public async getRecordsSummary(workerUid: string): Promise<RecordsSummaryResponse> {
    const cleanUid = workerUid.trim();

    const [employmentsResult, attendanceResult, paymentsResult, evidenceResult] = await Promise.all([
      employmentRepository.list(cleanUid, { limit: 100 }),
      attendanceRepository.list(cleanUid, { limit: 100 }),
      paymentRepository.list(cleanUid, { limit: 100 }),
      evidenceRepository.list(cleanUid, { limit: 100 }),
    ]);

    const employments = employmentsResult.items;
    const attendance = attendanceResult.items;
    const payments = paymentsResult.items;
    const evidence = evidenceResult.items;

    const activeEmployments = employments.filter((e: EmploymentRecord) => e.status === 'active');

    let totalRegularHours = 0;
    let totalOvertimeHours = 0;
    for (const att of attendance) {
      totalRegularHours += att.regularHours || 0;
      totalOvertimeHours += att.overtimeHours || 0;
    }

    let totalWagesReceivedPaise = 0;
    let totalWagesPendingPaise = 0;
    for (const pay of payments) {
      const classified = classifyPaymentRecord(pay);
      if (classified.isReceived) {
        totalWagesReceivedPaise += classified.amountPaidPaise;
      } else {
        totalWagesPendingPaise += classified.pendingAmountPaise;
      }
    }

    return {
      totalEmployments: employments.length,
      activeEmployments: activeEmployments.length,
      totalAttendanceDays: attendance.length,
      totalRegularHours,
      totalOvertimeHours,
      totalHoursWorked: totalRegularHours + totalOvertimeHours,
      totalWagesReceivedPaise,
      totalWagesReceivedRupees: totalWagesReceivedPaise / 100,
      totalWagesPendingPaise,
      totalWagesPendingRupees: totalWagesPendingPaise / 100,
      totalEvidenceRecords: evidence.length,
      recentAttendance: attendance.slice(0, 5),
      recentPayments: payments.slice(0, 5),
      activeEmploymentsList: activeEmployments,
      recentEvidence: evidence.slice(0, 5),
    };
  }
}

export const recordConfirmationService = new RecordConfirmationService();
