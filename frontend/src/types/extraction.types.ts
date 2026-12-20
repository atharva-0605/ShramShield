/**
 * ShramShield AI - Structured Extraction Types (Frontend)
 * Phase 3.2 + Phase 9.4.1 complete employment agreement fields
 */

export type RecordIntent =
  | 'employment_agreement'
  | 'daily_attendance'
  | 'wage_payment'
  | 'multiple_records'
  | 'unclear';

export type FieldSource = 'explicit' | 'inferred' | 'default' | 'none';

export interface FieldMeta<T> {
  value: T | null;
  rawText?: string | null;
  source: FieldSource;
  confidence: 'high' | 'medium' | 'low';
  isAmbiguous?: boolean;
}

export interface ExtractedAgreement {
  employerName: FieldMeta<string>;
  occupation: FieldMeta<string>;
  workplaceName: FieldMeta<string>;
  workplaceLocation: FieldMeta<string>;
  workplaceDistrict?: FieldMeta<string>;
  workplaceState?: FieldMeta<string>;
  wageType: FieldMeta<'daily' | 'hourly' | 'piece_rate' | 'monthly'>;
  agreedRateRupees: FieldMeta<number>;
  agreedRatePaise: FieldMeta<number>;
  standardHoursPerDay?: FieldMeta<number>;
  overtimeRateRupees?: FieldMeta<number>;
  overtimeRatePaise?: FieldMeta<number>;
  overtimeMultiplier?: FieldMeta<number>;
  pieceRateUnit?: FieldMeta<string>;
  startDate: FieldMeta<string>;
  endDate?: FieldMeta<string>;
}

export interface ExtractedAttendance {
  workDate: FieldMeta<string>;
  regularHours: FieldMeta<number>;
  overtimeHours: FieldMeta<number>;
  totalHours: FieldMeta<number>;
  contractorName: FieldMeta<string>;
  siteName: FieldMeta<string>;
  occupation: FieldMeta<string>;
}

export interface ExtractedPayment {
  paymentDate: FieldMeta<string>;
  amountPaidRupees: FieldMeta<number>;
  amountPaidPaise: FieldMeta<number>;
  paymentMode: FieldMeta<'cash' | 'bank_transfer' | 'upi' | 'cheque' | 'unpaid' | 'other'>;
  payerName: FieldMeta<string>;
  periodDescription?: FieldMeta<string>;
}

export interface ClarificationPrompt {
  field: string;
  question: string;
  reason: string;
}

export interface ExtractionRequest {
  transcript: string;
  preferredLanguage?: 'en' | 'hi' | 'mr';
  referenceDate?: string;
}

export interface ExtractionResponse {
  intent: RecordIntent;
  confidence: 'high' | 'medium' | 'low';
  originalTranscript: string;
  detectedLanguage: 'en' | 'hi' | 'mr' | 'mixed' | 'none';
  referenceDateUsed: string;
  agreement: ExtractedAgreement | null;
  attendance: ExtractedAttendance | null;
  payment: ExtractedPayment | null;
  missingFields: string[];
  ambiguousFields: string[];
  clarificationPrompts: ClarificationPrompt[];
  summary: string;
  extractedAt: string;
}
