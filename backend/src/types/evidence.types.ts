/**
 * ShramShield AI - Multimodal Evidence Extraction Types
 * Phase 4.1: Multimodal Evidence Upload & Gemini AI Extraction
 */

export type EvidenceDocumentType =
  | 'wage_slip'
  | 'attendance_register'
  | 'payment_receipt'
  | 'whatsapp_chat'
  | 'handwritten_diary'
  | 'identity_card'
  | 'other'
  | 'unrelated';

export type DocumentLegibility = 'legible' | 'partially_legible' | 'illegible';

export type ConfidenceLevel = 'high' | 'medium' | 'low';

export interface EvidenceExtractionRequest {
  fileBase64: string;
  fileName: string;
  mimeType: string;
  userConsent: boolean;
  preferredLanguage?: 'en' | 'hi' | 'mr';
}

export interface ExtractedDocumentDates {
  issueDate?: string | null; // YYYY-MM-DD
  periodStartDate?: string | null; // YYYY-MM-DD
  periodEndDate?: string | null; // YYYY-MM-DD
  workDates?: string[]; // array of YYYY-MM-DD
}

export interface ExtractedDocumentHours {
  regularHours?: number | null;
  overtimeHours?: number | null;
  totalHours?: number | null;
  daysWorked?: number | null;
}

export interface ExtractedDocumentWages {
  wageType?: 'daily' | 'monthly' | 'piece_rate' | 'hourly' | null;
  wageRatePaise?: number | null;
  grossAmountPaise?: number | null;
  deductionsPaise?: number | null;
  netAmountPaise?: number | null;
  deductionReason?: string | null;
}

export interface ExtractedDocumentPayment {
  paymentMode?: 'cash' | 'bank_transfer' | 'upi' | 'cheque' | 'other' | null;
  paymentStatus?: 'full' | 'partial' | 'pending' | null;
  transactionReference?: string | null;
  payerName?: string | null;
}

export interface ExtractedDocumentData {
  employerName: string | null;
  workerName: string | null;
  contractorPhone?: string | null;
  workLocation?: string | null;
  dates: ExtractedDocumentDates;
  hours: ExtractedDocumentHours;
  wages: ExtractedDocumentWages;
  payment: ExtractedDocumentPayment;
  rawOcrSnippet: string;
  missingFields: string[];
  ambiguities: string[];
  limitations: string[];
  clarificationPrompt: {
    en: string;
    hi: string;
    mr: string;
  };
}

export interface EvidenceFileMetadata {
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Hash: string;
  processedAt: string;
  retentionPolicy: string; // "In-memory processing only. Original file discarded immediately; zero persistent storage."
}

export interface EvidenceAnalysisResponse {
  success: boolean;
  data: {
    documentType: EvidenceDocumentType;
    documentLegibility: DocumentLegibility;
    isEmploymentRelated: boolean;
    confidence: ConfidenceLevel;
    extractedData: ExtractedDocumentData;
    fileMetadata: EvidenceFileMetadata;
    authenticityDisclaimer: string;
  };
  error?: string;
}

/**
 * Worker-confirmed fields structure
 */
export interface WorkerConfirmedFields {
  employerName?: string | null;
  workerName?: string | null;
  contractorPhone?: string | null;
  workLocation?: string | null;
  dates?: ExtractedDocumentDates;
  hours?: ExtractedDocumentHours;
  wages?: ExtractedDocumentWages;
  payment?: ExtractedDocumentPayment;
}

/**
 * Request body for confirming and persisting evidence
 */
export interface ConfirmEvidenceRequest {
  documentType: EvidenceDocumentType;
  source?: 'file_upload' | 'camera_upload' | 'manual';
  mimeType: string;
  fileName: string;
  fileSizeBytes?: number;
  sha256Hash: string;
  documentLegibility?: DocumentLegibility;
  confidence?: ConfidenceLevel;
  isEmploymentRelated?: boolean;
  rawOcrSnippet?: string;
  limitations?: string[];
  missingFields?: string[];
  aiExtractedData?: ExtractedDocumentData;
  workerConfirmedData: WorkerConfirmedFields;
  hasWorkerEdits?: boolean;
  workerNotes?: string;
  employmentId?: string;
  attendanceIds?: string[];
  paymentIds?: string[];
}

/**
 * Response after evidence confirmation
 */
export interface ConfirmEvidenceResponse {
  success: boolean;
  message: string;
  isDuplicate?: boolean;
  evidenceId: string;
  confirmedAt: string;
  evidence?: any;
}

/**
 * Filter query parameters for Evidence Vault
 */
export interface EvidenceFilterQuery {
  documentType?: string;
  search?: string;
  limit?: number;
  startAfterId?: string;
}

/**
 * Update request for an evidence record
 */
export interface UpdateEvidenceRequest {
  workerNotes?: string;
  employmentId?: string;
  attendanceIds?: string[];
  paymentIds?: string[];
  workerConfirmedData?: WorkerConfirmedFields;
}

