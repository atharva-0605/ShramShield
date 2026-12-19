/**
 * ShramShield AI - Core Firestore Data Schemas
 * Phase 2.2: Firestore Database Schema & Secure Data Management
 */

export type VerificationStatus =
  | 'unverified'
  | 'voice_logged'
  | 'ocr_extracted'
  | 'contractor_acknowledged'
  | 'disputed'
  | 'verified'
  | 'worker_confirmed';

export type EmploymentStatus = 'active' | 'completed' | 'terminated' | 'disputed';
export type WageType = 'daily' | 'piece_rate' | 'monthly' | 'hourly';
export type AttendanceStatus = 'present' | 'half_day' | 'overtime_only' | 'absent' | 'holiday';
export type PaymentMode = 'cash' | 'bank_transfer' | 'upi' | 'cheque' | 'unpaid';
export type PaymentStatus = 'full' | 'partial' | 'pending' | 'delayed' | 'defaulted';

export type EvidenceType =
  | 'audio_log'
  | 'wage_slip'
  | 'muster_roll'
  | 'diary_page'
  | 'chat_screenshot'
  | 'bank_sms'
  | 'attendance_register'
  | 'payment_receipt'
  | 'whatsapp_chat'
  | 'handwritten_diary'
  | 'identity_card'
  | 'other'
  | 'unrelated';

export type EvidenceSource = 'voice_recording' | 'camera_upload' | 'sms' | 'manual' | 'file_upload';

export type DiscrepancyType =
  | 'below_statutory_minimum'
  | 'unpaid_wages'
  | 'unpaid_overtime'
  | 'unlawful_deduction'
  | 'delayed_payment';

export type DiscrepancySeverity = 'low' | 'medium' | 'high' | 'critical';
export type DiscrepancyStatus = 'detected' | 'disputed' | 'resolved' | 'escalated_to_grievance';

export type GrievanceAuthority =
  | 'labour_commissioner'
  | 'dlsa_legal_aid'
  | 'trade_union'
  | 'police_station';

export type GrievanceStatus = 'draft' | 'generated' | 'filed' | 'hearing_scheduled' | 'closed';

/**
 * Monetary Utilities (Integer Paise Representation)
 * 1 INR = 100 paise. Prevents floating point precision errors.
 */
export const rupeesToPaise = (rupees: number): number => {
  if (typeof rupees !== 'number' || isNaN(rupees)) {
    throw new Error('Invalid rupee value: must be a valid number');
  }
  return Math.round(rupees * 100);
};

export const paiseToRupees = (paise: number): number => {
  if (typeof paise !== 'number' || !Number.isInteger(paise)) {
    throw new Error('Invalid paise value: must be an integer');
  }
  return paise / 100;
};

export const formatPaiseAsRupees = (paise: number): string => {
  const rupees = paiseToRupees(paise);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(rupees);
};

/**
 * Date Validator: YYYY-MM-DD format
 */
export const isValidISODate = (dateString: string): boolean => {
  if (!dateString || typeof dateString !== 'string') return false;
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  const d = new Date(dateString);
  return d instanceof Date && !isNaN(d.getTime()) && dateString === d.toISOString().split('T')[0];
};

/**
 * 1. Employment and Employer Record
 * Path: workers/{uid}/employments/{employmentId}
 */
export interface EmploymentRecord {
  id: string;
  workerUid: string;
  employerName: string;
  employerPhone?: string;
  workplaceName: string;
  workplaceState: string;
  workplaceDistrict: string;
  workplaceAddress?: string;
  occupation: string;
  wageType: WageType;
  agreedRatePaise: number; // integer paise
  overtimeRatePaise?: number; // integer paise per overtime hour (optional)
  standardHoursPerDay?: number; // standard daily work hours, default 8 (optional)
  pieceRateUnit?: string; // unit name for piece-rate e.g. "meter", "brick", "sqft" (optional)
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  evidenceIds?: string[];
  status: EmploymentStatus;
  verificationStatus: VerificationStatus;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

/**
 * 2. Attendance and Working Hours Record
 * Path: workers/{uid}/attendance/{attendanceId}
 */
export interface AttendanceRecord {
  id: string;
  workerUid: string;
  employmentId?: string;
  workDate: string; // YYYY-MM-DD
  regularHours: number; // e.g. 8.0
  overtimeHours: number; // e.g. 2.0
  completedUnits?: number; // e.g. 50 (for piece-rate agreements)
  unitType?: string; // e.g. "brick", "meter"
  deductionsPaise?: number; // optional day-level deduction (advance/food)
  deductionReason?: string;
  status: AttendanceStatus;
  siteName?: string;
  contractorName?: string;
  notes?: string;
  evidenceIds?: string[];
  verificationStatus: VerificationStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * 3. Wage Agreement and Payment Record
 * Path: workers/{uid}/payments/{paymentId}
 */
export interface PaymentRecord {
  id: string;
  workerUid: string;
  employmentId?: string;
  paymentDate: string; // YYYY-MM-DD
  periodStartDate: string; // YYYY-MM-DD
  periodEndDate: string; // YYYY-MM-DD
  amountDuePaise: number; // integer paise
  amountPaidPaise: number; // integer paise
  deductionsPaise: number; // integer paise (default 0)
  deductionReason?: string;
  paymentMode: PaymentMode;
  paymentStatus: PaymentStatus;
  isPromisedPayment?: boolean; // explicit flag for promised or pending payments
  payerName?: string;
  notes?: string;
  transactionReference?: string;
  evidenceIds?: string[];
  verificationStatus: VerificationStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * 4. Evidence Metadata and Extracted Information
 * Path: workers/{uid}/evidence/{evidenceId}
 */
export interface ExtractedEvidenceData {
  ocrText?: string;
  audioTranscription?: string;
  extractedDates?: string[];
  extractedAmountsPaise?: number[];
  contractorName?: string;
  confidenceScore?: number;
}

export interface EvidenceMetadata {
  id: string;
  workerUid: string;
  evidenceType: EvidenceType;
  source: EvidenceSource;
  mimeType: string;
  fileSizeBytes?: number;
  originalFileName?: string;
  sha256Hash: string;
  retentionPolicy?: string;
  documentLegibility?: 'legible' | 'partially_legible' | 'illegible';
  confidence?: 'high' | 'medium' | 'low';
  isEmploymentRelated?: boolean;
  employmentId?: string;
  attendanceIds?: string[];
  paymentIds?: string[];
  aiExtractedData?: ExtractedEvidenceData | Record<string, any>;
  workerConfirmedData?: Record<string, any>;
  hasWorkerEdits?: boolean;
  workerNotes?: string;
  rawOcrSnippet?: string;
  extractionLimitations?: string[];
  missingFields?: string[];
  verificationStatus: VerificationStatus;
  confirmedAt?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * 5. Wage Discrepancies and Statutory Alerts
 * Path: workers/{uid}/discrepancies/{discrepancyId}
 */
export interface WageDiscrepancy {
  id: string;
  workerUid: string;
  employmentId?: string;
  periodStartDate: string; // YYYY-MM-DD
  periodEndDate: string; // YYYY-MM-DD
  discrepancyType: DiscrepancyType;
  calculatedStatutoryDuePaise: number; // integer paise
  actualDisbursedPaise: number; // integer paise
  shortfallPaise: number; // calculatedStatutoryDuePaise - actualDisbursedPaise
  statutoryBenchmarkPaise?: number; // state notified rate
  legalBasis?: string; // e.g. Code on Wages, 2019
  severity: DiscrepancySeverity;
  status: DiscrepancyStatus;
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

/**
 * 6. Formal Grievance Reports and Legal Petitions
 * Path: workers/{uid}/grievances/{grievanceId}
 */
export interface GrievanceReport {
  id: string;
  workerUid: string;
  title: string;
  targetAuthority: GrievanceAuthority;
  state: string;
  district: string;
  employerName: string;
  totalClaimPaise: number; // integer paise
  discrepancyIds: string[];
  evidenceIds: string[];
  reportContent: string; // formal petition text / markdown
  filingStatus: GrievanceStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Subcollection Name Constants
 */
export const SUBCOLLECTIONS = {
  EMPLOYMENTS: 'employments',
  ATTENDANCE: 'attendance',
  PAYMENTS: 'payments',
  EVIDENCE: 'evidence',
  DISCREPANCIES: 'discrepancies',
  GRIEVANCES: 'grievances',
} as const;

export type SubcollectionName = (typeof SUBCOLLECTIONS)[keyof typeof SUBCOLLECTIONS];
