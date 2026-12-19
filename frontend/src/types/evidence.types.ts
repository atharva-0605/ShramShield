/**
 * ShramShield AI - Frontend Evidence Extraction Types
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
  issueDate?: string | null;
  periodStartDate?: string | null;
  periodEndDate?: string | null;
  workDates?: string[];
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
  retentionPolicy: string;
}

export interface EvidenceAnalysisData {
  documentType: EvidenceDocumentType;
  documentLegibility: DocumentLegibility;
  isEmploymentRelated: boolean;
  confidence: ConfidenceLevel;
  extractedData: ExtractedDocumentData;
  fileMetadata: EvidenceFileMetadata;
  authenticityDisclaimer: string;
}

export interface EvidenceAnalysisResponse {
  success: boolean;
  data: EvidenceAnalysisData;
  error?: string;
}

/**
 * Worker confirmed field edits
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
 * Request payload to confirm and persist evidence in Firestore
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
 * Saved evidence record in Evidence Vault
 */
export interface SavedEvidenceItem {
  id: string;
  workerUid: string;
  evidenceType: EvidenceDocumentType;
  source: string;
  mimeType: string;
  fileSizeBytes?: number;
  originalFileName: string;
  sha256Hash: string;
  retentionPolicy?: string;
  documentLegibility: DocumentLegibility;
  confidence: ConfidenceLevel;
  isEmploymentRelated: boolean;
  employmentId?: string;
  attendanceIds?: string[];
  paymentIds?: string[];
  aiExtractedData?: ExtractedDocumentData;
  workerConfirmedData?: WorkerConfirmedFields;
  hasWorkerEdits?: boolean;
  workerNotes?: string;
  rawOcrSnippet?: string;
  extractionLimitations?: string[];
  missingFields?: string[];
  verificationStatus: string;
  confirmedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConfirmEvidenceResponse {
  success: boolean;
  message: string;
  isDuplicate?: boolean;
  evidenceId: string;
  confirmedAt: string;
  evidence?: SavedEvidenceItem;
  error?: string;
}

export interface EvidenceFilterQuery {
  documentType?: string;
  search?: string;
  limit?: number;
  startAfterId?: string;
}

export interface EvidenceListResponse {
  success: boolean;
  data: {
    items: SavedEvidenceItem[];
    total: number;
    hasMore: boolean;
    lastId?: string;
  };
  error?: string;
}

export interface UpdateEvidenceRequest {
  workerNotes?: string;
  employmentId?: string;
  attendanceIds?: string[];
  paymentIds?: string[];
  workerConfirmedData?: WorkerConfirmedFields;
}

