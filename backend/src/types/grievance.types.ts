/**
 * ShramShield AI - Grievance Types
 * Stage 7: AI Grievance Assistance & Statutory Petition Drafting
 */

export type GrievanceType =
  | 'unpaid_wages'
  | 'delayed_payment'
  | 'unauthorized_deductions'
  | 'overtime_non_payment'
  | 'general_dispute';

export type RecipientAuthority =
  | 'Labour Commissioner / Conciliation Officer'
  | 'Employer / Principal Contractor'
  | 'District Legal Services Authority (DLSA)';

export interface GrievanceDraftRequest {
  employmentId: string;
  discrepancyId?: string;
  evidenceIds?: string[];
  grievanceType: GrievanceType;
  recipientAuthority: RecipientAuthority;
  language: 'en' | 'hi' | 'mr';
  customNotes?: string;
}

export interface GrievanceRecord {
  id: string;
  workerUid: string;
  employmentId: string;
  discrepancyId?: string;
  evidenceIds?: string[];
  grievanceType: GrievanceType;
  recipientAuthority: RecipientAuthority;
  language: 'en' | 'hi' | 'mr';
  subject: string;
  letterContent: string;
  workerName: string;
  district?: string;
  state?: string;
  employerName: string;
  workLocation?: string;
  periodStart?: string;
  periodEnd?: string;
  claimedAmountRupees?: number;
  evidenceReferences: string[];
  statutoryCitations: string[];
  status: 'draft' | 'confirmed';
  createdAt: string;
  updatedAt: string;
}

export interface GrievanceDraftResponse {
  subject: string;
  letterContent: string;
  claimedAmountRupees: number;
  evidenceReferences: string[];
  statutoryCitations: string[];
  workerName: string;
  district?: string;
  state?: string;
  employerName: string;
  workLocation?: string;
  periodStart?: string;
  periodEnd?: string;
}
