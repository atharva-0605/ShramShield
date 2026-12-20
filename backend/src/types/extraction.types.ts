/**
 * ShramShield AI - Structured Employment Extraction Types
 * Phase 3.2: Gemini Structured Employment Information Extraction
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
  startDate: FieldMeta<string>; // YYYY-MM-DD
  endDate?: FieldMeta<string>; // YYYY-MM-DD
}

export interface ExtractedAttendance {
  workDate: FieldMeta<string>; // YYYY-MM-DD
  regularHours: FieldMeta<number>;
  overtimeHours: FieldMeta<number>;
  totalHours: FieldMeta<number>;
  contractorName: FieldMeta<string>;
  siteName: FieldMeta<string>;
  occupation: FieldMeta<string>;
}

export interface ExtractedPayment {
  paymentDate: FieldMeta<string>; // YYYY-MM-DD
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
  referenceDate?: string; // Optional reference date (defaults to today in IST YYYY-MM-DD)
}

export interface ExtractionResponse {
  intent: RecordIntent;
  confidence: 'high' | 'medium' | 'low';
  originalTranscript: string;
  detectedLanguage: 'en' | 'hi' | 'mr' | 'mixed' | 'none';
  referenceDateUsed: string; // YYYY-MM-DD
  agreement: ExtractedAgreement | null;
  attendance: ExtractedAttendance | null;
  payment: ExtractedPayment | null;
  missingFields: string[];
  ambiguousFields: string[];
  clarificationPrompts: ClarificationPrompt[];
  summary: string;
  extractedAt: string;
}
