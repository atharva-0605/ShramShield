/**
 * ShramShield AI - Wage Calculation Engine Types
 * Phase 5.1: Deterministic Wage Calculation Engine
 */

import {
  WageType,
  AttendanceStatus,
  PaymentMode,
  PaymentStatus,
  VerificationStatus,
} from './schema.types';

/**
 * Input query parameters for wage calculation
 */
export interface WageCalculationQuery {
  employmentId: string;
  startDate?: string; // YYYY-MM-DD (optional, defaults to employment start or earliest attendance)
  endDate?: string;   // YYYY-MM-DD (optional, defaults to today or latest attendance)
  includePendingPayments?: boolean; // default false
}

/**
 * Itemized daily log entry for audit breakdown
 */
export interface DailyLogItem {
  attendanceId: string;
  workDate: string;
  status: AttendanceStatus;
  regularHours: number;
  overtimeHours: number;
  completedUnits?: number;
  unitType?: string;
  baseWagePaise: number;
  overtimeWagePaise: number;
  deductionsPaise: number;
  netDailyWagePaise: number;
  notes?: string;
  verificationStatus: VerificationStatus;
  isOvertimeOnly: boolean;
}

/**
 * Itemized payment log entry for audit breakdown
 */
export interface PaymentLogItem {
  paymentId: string;
  paymentDate: string;
  periodStartDate: string;
  periodEndDate: string;
  amountDuePaise: number;
  amountPaidPaise: number;
  deductionsPaise: number;
  deductionReason?: string;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  isReceived: boolean;
  isPromised: boolean;
  verificationStatus: VerificationStatus;
}

/**
 * Aggregated summary of attendance records
 */
export interface AttendanceSummary {
  totalDaysPresent: number;
  totalHalfDays: number;
  totalOvertimeOnlyDays: number;
  totalDaysAbsent: number;
  totalDaysHoliday: number;
  totalRegularHours: number;
  totalOvertimeHours: number;
  totalUnitsCompleted: number;
  unitType?: string;
  duplicateRecordsSkipped: number;
}

/**
 * Complete monetary calculation breakdown in integer paise and rupee representations
 */
export interface WageBreakdown {
  baseWagesPaise: number;
  baseWagesRupees: number;
  overtimeWagesPaise: number;
  overtimeWagesRupees: number;
  grossWagesPaise: number;
  grossWagesRupees: number;
  deductionsPaise: number;
  deductionsRupees: number;
  expectedNetWagesPaise: number;
  expectedNetWagesRupees: number;
  actualPaymentsPaise: number;
  actualPaymentsRupees: number;
  pendingPaymentsPaise: number;
  pendingPaymentsRupees: number;
  outstandingBalancePaise: number;
  outstandingBalanceRupees: number;
}

/**
 * Calculation window period metadata
 */
export interface CalculationPeriod {
  startDate: string;
  endDate: string;
  daysInPeriod: number;
  isFullEmploymentPeriod: boolean;
}

/**
 * References to source Firestore documents used in this calculation
 */
export interface SourceRecordIds {
  employmentId: string;
  attendanceIds: string[];
  paymentIds: string[];
  excludedAttendanceIds: string[];
}

/**
 * Data sufficiency grade for legal & discrepancy workflows
 */
export type DataSufficiency = 'sufficient' | 'partial' | 'insufficient';

/**
 * Complete transparent wage calculation response
 */
export interface WageCalculationResult {
  workerUid: string;
  employmentId: string;
  employerName: string;
  workplaceName: string;
  occupation: string;
  wageType: WageType;
  agreedRatePaise: number;
  agreedRateRupees: number;
  overtimeRatePaise: number | null;
  overtimeRateRupees: number | null;
  standardHoursPerDay: number;
  pieceRateUnit?: string;
  period: CalculationPeriod;
  attendanceSummary: AttendanceSummary;
  breakdown: WageBreakdown;
  itemizedLogs: {
    dailyLogs: DailyLogItem[];
    paymentLogs: PaymentLogItem[];
  };
  sourceRecordIds: SourceRecordIds;
  dataSufficiency: DataSufficiency;
  warnings: string[];
  limitations: string[];
  calculatedAt: string;
}
