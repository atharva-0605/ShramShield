/**
 * ShramShield AI - Wage Calculation Types (Frontend)
 * Phase 5.1: Deterministic Wage Calculation Engine
 */

export type WageType = 'daily' | 'piece_rate' | 'monthly' | 'hourly';
export type AttendanceStatus = 'present' | 'half_day' | 'overtime_only' | 'absent' | 'holiday';
export type PaymentMode = 'cash' | 'bank_transfer' | 'upi' | 'cheque' | 'unpaid';
export type PaymentStatus = 'full' | 'partial' | 'pending' | 'delayed' | 'defaulted';
export type DataSufficiency = 'sufficient' | 'partial' | 'insufficient';

export interface WageCalculationQuery {
  employmentId: string;
  startDate?: string;
  endDate?: string;
  includePendingPayments?: boolean;
}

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
  verificationStatus: string;
  isOvertimeOnly: boolean;
}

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
  verificationStatus: string;
}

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

export interface CalculationPeriod {
  startDate: string;
  endDate: string;
  daysInPeriod: number;
  isFullEmploymentPeriod: boolean;
}

export interface SourceRecordIds {
  employmentId: string;
  attendanceIds: string[];
  paymentIds: string[];
  excludedAttendanceIds: string[];
}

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

export interface WageDiscrepancyItem {
  id: string;
  workerUid: string;
  employmentId?: string;
  periodStartDate: string;
  periodEndDate: string;
  discrepancyType: 'below_statutory_minimum' | 'unpaid_wages' | 'unpaid_overtime' | 'unlawful_deduction' | 'delayed_payment';
  calculatedStatutoryDuePaise: number;
  actualDisbursedPaise: number;
  shortfallPaise: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'detected' | 'disputed' | 'resolved' | 'escalated_to_grievance';
  title?: string;
  description?: string;
  sourceRecordIds?: {
    employmentId?: string;
    attendanceIds?: string[];
    paymentIds?: string[];
  };
  aiExplanation?: {
    en: string;
    hi: string;
    mr: string;
  };
  suggestedActions?: {
    en: string[];
    hi: string[];
    mr: string[];
  };
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DiscrepancyDetectionResponse {
  calculation: WageCalculationResult;
  discrepancies: WageDiscrepancyItem[];
}
