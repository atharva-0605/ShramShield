/**
 * ShramShield AI - Records & Employment Management Types (Frontend)
 * Phase 3.3 + Phase 9.4.1 complete employment agreement fields & inputSource separation
 */

export type WageType = 'hourly' | 'daily' | 'piece_rate' | 'monthly';
export type EmploymentStatus = 'active' | 'completed' | 'terminated' | 'disputed';
export type VerificationStatus =
  | 'unverified'
  | 'worker_asserted'
  | 'worker_confirmed'
  | 'voice_logged'
  | 'document_matched'
  | 'employer_confirmed';
export type AttendanceStatus = 'present' | 'half_day' | 'absent' | 'overtime_only';
export type PaymentMode = 'cash' | 'bank_transfer' | 'upi' | 'cheque' | 'unpaid' | 'other';
export type PaymentStatus = 'pending' | 'partial' | 'full' | 'delayed' | 'disputed';
export type InputSource = 'voice_recording' | 'audio_upload' | 'manual_text';

export interface EmploymentRecord {
  id: string;
  workerUid: string;
  employerName: string;
  employerPhone?: string;
  workplaceName: string;
  workplaceState: string;
  workplaceDistrict: string;
  occupation: string;
  wageType: WageType;
  agreedRatePaise: number;
  standardHoursPerDay?: number;
  overtimeRatePaise?: number;
  pieceRateUnit?: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string;
  status: EmploymentStatus;
  notes?: string;
  inputSource?: InputSource;
  verificationStatus: VerificationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  workerUid: string;
  employmentId?: string;
  workDate: string; // YYYY-MM-DD
  regularHours: number;
  overtimeHours: number;
  status: AttendanceStatus;
  siteName?: string;
  contractorName?: string;
  notes?: string;
  inputSource?: InputSource;
  verificationStatus: VerificationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  workerUid: string;
  employmentId?: string;
  paymentDate: string; // YYYY-MM-DD
  periodStartDate: string;
  periodEndDate: string;
  amountDuePaise: number;
  amountPaidPaise: number;
  deductionsPaise: number;
  deductionReason?: string;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  isPromisedPayment?: boolean;
  payerName?: string;
  notes?: string;
  transactionReference?: string;
  inputSource?: InputSource;
  verificationStatus: VerificationStatus;
  createdAt: string;
  updatedAt: string;
}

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
  startDate: string;
  endDate?: string;
}

export interface ConfirmedAttendanceInput {
  employmentId?: string;
  workDate: string;
  regularHours: number;
  overtimeHours?: number;
  status?: AttendanceStatus;
  siteName?: string;
  contractorName?: string;
  notes?: string;
}

export interface ConfirmedPaymentInput {
  employmentId?: string;
  paymentDate: string;
  periodStartDate?: string;
  periodEndDate?: string;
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
  inputSource?: InputSource;
  selectedEmploymentId?: string;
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

export interface ListResponse<T> {
  items: T[];
  total: number;
  hasMore: boolean;
  lastId?: string;
}
