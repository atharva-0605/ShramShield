/**
 * ShramShield AI - Record Confirmation & Batch Submission Types
 * Phase 3.3: Worker Confirmation, Persistent Storage & Employment Management
 */

import {
  WageType,
  AttendanceStatus,
  PaymentMode,
  PaymentStatus,
  EmploymentRecord,
  AttendanceRecord,
  PaymentRecord,
} from './schema.types';

export interface ConfirmedAgreementInput {
  employerName: string;
  employerPhone?: string;
  workplaceName: string;
  workplaceState?: string;
  workplaceDistrict?: string;
  occupation: string;
  wageType: WageType;
  agreedRatePaise: number;
  standardHoursPerDay?: number;
  overtimeRatePaise?: number;
  pieceRateUnit?: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string;
}

export interface ConfirmedAttendanceInput {
  employmentId?: string;
  workDate: string; // YYYY-MM-DD
  regularHours: number; // e.g. 8.0
  overtimeHours?: number; // e.g. 2.0
  status?: AttendanceStatus;
  siteName?: string;
  contractorName?: string;
  occupation?: string;
  notes?: string;
}

export interface ConfirmedPaymentInput {
  employmentId?: string;
  paymentDate: string; // YYYY-MM-DD
  periodStartDate?: string; // YYYY-MM-DD
  periodEndDate?: string; // YYYY-MM-DD
  amountDuePaise: number;
  amountPaidPaise: number;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  payerName?: string;
  isPromisedPayment?: boolean;
  notes?: string;
}

export interface BatchConfirmationRequest {
  idempotencyKey?: string;
  originalTranscript?: string;
  inputSource?: 'voice_recording' | 'audio_upload' | 'manual_text';
  selectedEmploymentId?: string; // Existing employment to link to
  agreement?: ConfirmedAgreementInput;
  attendance?: ConfirmedAttendanceInput;
  payment?: ConfirmedPaymentInput;
  workerCorrections?: Record<string, any>;
}

export interface BatchConfirmationResponse {
  success: boolean;
  message: string;
  isDuplicate?: boolean;
  savedRecords: {
    employment?: EmploymentRecord;
    attendance?: AttendanceRecord;
    payment?: PaymentRecord;
  };
  confirmedAt: string;
}

export interface RecordsSummaryResponse {
  totalEmployments: number;
  activeEmployments: number;
  totalAttendanceDays: number;
  totalRegularHours: number;
  totalOvertimeHours: number;
  totalHoursWorked: number;
  totalWagesReceivedPaise: number;
  totalWagesReceivedRupees: number;
  totalWagesPendingPaise: number;
  totalWagesPendingRupees: number;
  totalEvidenceRecords?: number;
  recentAttendance: AttendanceRecord[];
  recentPayments: PaymentRecord[];
  activeEmploymentsList: EmploymentRecord[];
  recentEvidence?: any[];
}
