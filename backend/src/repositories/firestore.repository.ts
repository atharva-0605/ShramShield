import { firebaseAdminService } from '../services/firebaseAdmin.service';
import type { Query, QueryDocumentSnapshot } from 'firebase-admin/firestore';
import {
  SubcollectionName,
  SUBCOLLECTIONS,
  EmploymentRecord,
  AttendanceRecord,
  PaymentRecord,
  EvidenceMetadata,
  WageDiscrepancy,
  GrievanceReport,
  isValidISODate,
} from '../types/schema.types';

export interface PaginationOptions {
  limit?: number;
  startAfterId?: string;
  orderByField?: string;
  orderDirection?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  hasMore: boolean;
  lastId?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Generic Base Subcollection Repository
 * Enforces worker-level subcollection scoping: workers/{workerUid}/{subcollection}/{docId}
 */
export class BaseSubcollectionRepository<T extends { id: string; workerUid: string; createdAt: string; updatedAt: string }> {
  constructor(protected readonly subcollectionName: SubcollectionName) {}

  protected getSubcollectionRef(workerUid: string) {
    if (!workerUid || typeof workerUid !== 'string' || !workerUid.trim()) {
      throw new Error('Unauthorized or invalid worker UID provided to repository');
    }
    const firestore = firebaseAdminService.getFirestore();
    return firestore.collection('workers').doc(workerUid.trim()).collection(this.subcollectionName);
  }

  /**
   * Create a new record under workers/{workerUid}/{subcollection}
   */
  public async create(
    workerUid: string,
    data: Omit<T, 'id' | 'workerUid' | 'createdAt' | 'updatedAt'>,
    customId?: string
  ): Promise<T> {
    const subcol = this.getSubcollectionRef(workerUid);
    const docRef = customId ? subcol.doc(customId) : subcol.doc();
    const now = new Date().toISOString();

    const record = {
      ...data,
      id: docRef.id,
      workerUid: workerUid.trim(),
      createdAt: now,
      updatedAt: now,
    } as unknown as T;

    // Filter out undefined keys for Firestore compatibility
    const sanitized = Object.fromEntries(
      Object.entries(record).filter(([_, v]: [string, unknown]) => v !== undefined)
    );

    await docRef.set(sanitized);
    return sanitized as T;
  }

  /**
   * Retrieve a single record by ID under workers/{workerUid}/{subcollection}/{id}
   */
  public async getById(workerUid: string, id: string): Promise<T | null> {
    if (!id || typeof id !== 'string') return null;
    const docRef = this.getSubcollectionRef(workerUid).doc(id.trim());
    const snap = await docRef.get();
    if (!snap.exists) return null;
    return snap.data() as T;
  }

  /**
   * Update an existing record
   */
  public async update(
    workerUid: string,
    id: string,
    data: Partial<Omit<T, 'id' | 'workerUid' | 'createdAt'>>
  ): Promise<T> {
    if (!id || typeof id !== 'string') {
      throw new Error('Valid document ID is required for update');
    }
    const docRef = this.getSubcollectionRef(workerUid).doc(id.trim());
    const snap = await docRef.get();
    if (!snap.exists) {
      throw new Error(`Record with ID ${id} not found under worker subcollection ${this.subcollectionName}`);
    }

    const now = new Date().toISOString();
    const updatePayload = {
      ...data,
      updatedAt: now,
    };

    const sanitized = Object.fromEntries(
      Object.entries(updatePayload).filter(([_, v]: [string, unknown]) => v !== undefined)
    );

    await docRef.set(sanitized, { merge: true });
    const updatedSnap = await docRef.get();
    return updatedSnap.data() as T;
  }

  /**
   * Delete a record
   */
  public async delete(workerUid: string, id: string): Promise<boolean> {
    if (!id || typeof id !== 'string') return false;
    const docRef = this.getSubcollectionRef(workerUid).doc(id.trim());
    const snap = await docRef.get();
    if (!snap.exists) return false;
    await docRef.delete();
    return true;
  }

  /**
   * List and paginate records
   */
  public async list(workerUid: string, options?: PaginationOptions): Promise<PaginatedResult<T>> {
    const limit = Math.min(Math.max(options?.limit || 20, 1), 100);
    const orderField = options?.orderByField || 'createdAt';
    const orderDir = options?.orderDirection || 'desc';

    let query: Query = this.getSubcollectionRef(workerUid).orderBy(orderField, orderDir);

    if (options?.startAfterId) {
      const startDoc = await this.getSubcollectionRef(workerUid).doc(options.startAfterId).get();
      if (startDoc.exists) {
        query = query.startAfter(startDoc);
      }
    }

    const snapshot = await query.limit(limit + 1).get();
    const docs = snapshot.docs;
    const hasMore = docs.length > limit;
    const resultDocs = hasMore ? docs.slice(0, limit) : docs;

    const items = resultDocs.map((doc: QueryDocumentSnapshot) => doc.data() as T);
    const lastId = items.length > 0 ? items[items.length - 1].id : undefined;

    return {
      items,
      total: items.length,
      hasMore,
      lastId,
    };
  }
}

/**
 * 1. Employment Repository with Domain Validation
 */
export class EmploymentRepository extends BaseSubcollectionRepository<EmploymentRecord> {
  constructor() {
    super(SUBCOLLECTIONS.EMPLOYMENTS);
  }

  public validate(input: Partial<EmploymentRecord>): ValidationResult {
    const errors: string[] = [];
    if (!input.employerName || typeof input.employerName !== 'string' || input.employerName.trim().length < 2) {
      errors.push('Employer / contractor name is required (at least 2 characters)');
    }
    if (!input.workplaceName || typeof input.workplaceName !== 'string' || input.workplaceName.trim().length < 2) {
      errors.push('Workplace site name is required');
    }
    if (!input.workplaceState || typeof input.workplaceState !== 'string') {
      errors.push('Workplace state is required');
    }
    if (!input.workplaceDistrict || typeof input.workplaceDistrict !== 'string') {
      errors.push('Workplace district is required');
    }
    if (!input.agreedRatePaise || !Number.isInteger(input.agreedRatePaise) || input.agreedRatePaise <= 0) {
      errors.push('Agreed rate must be a positive integer in paise (e.g. 50000 paise for ₹500)');
    }
    if (!input.startDate || !isValidISODate(input.startDate)) {
      errors.push('Start date is required and must follow YYYY-MM-DD format');
    }
    if (input.endDate && !isValidISODate(input.endDate)) {
      errors.push('End date must follow YYYY-MM-DD format if provided');
    }
    return { valid: errors.length === 0, errors };
  }
}

/**
 * 2. Attendance Repository with Domain Validation
 */
export class AttendanceRepository extends BaseSubcollectionRepository<AttendanceRecord> {
  constructor() {
    super(SUBCOLLECTIONS.ATTENDANCE);
  }

  public validate(input: Partial<AttendanceRecord>): ValidationResult {
    const errors: string[] = [];
    if (!input.workDate || !isValidISODate(input.workDate)) {
      errors.push('Work date is required and must follow YYYY-MM-DD format');
    }
    if (input.regularHours === undefined || typeof input.regularHours !== 'number' || input.regularHours < 0 || input.regularHours > 24) {
      errors.push('Regular hours must be a number between 0 and 24');
    }
    if (input.overtimeHours !== undefined && (typeof input.overtimeHours !== 'number' || input.overtimeHours < 0 || input.overtimeHours > 24)) {
      errors.push('Overtime hours must be a positive number if provided');
    }
    const allowedStatuses = ['present', 'half_day', 'overtime_only', 'absent', 'holiday'];
    if (!input.status || !allowedStatuses.includes(input.status)) {
      errors.push(`Attendance status must be one of: ${allowedStatuses.join(', ')}`);
    }
    return { valid: errors.length === 0, errors };
  }
}

/**
 * 3. Payment Repository with Domain Validation
 */
export class PaymentRepository extends BaseSubcollectionRepository<PaymentRecord> {
  constructor() {
    super(SUBCOLLECTIONS.PAYMENTS);
  }

  public validate(input: Partial<PaymentRecord>): ValidationResult {
    const errors: string[] = [];
    if (!input.paymentDate || !isValidISODate(input.paymentDate)) {
      errors.push('Payment date is required and must follow YYYY-MM-DD format');
    }
    if (!input.periodStartDate || !isValidISODate(input.periodStartDate)) {
      errors.push('Period start date is required and must follow YYYY-MM-DD format');
    }
    if (!input.periodEndDate || !isValidISODate(input.periodEndDate)) {
      errors.push('Period end date is required and must follow YYYY-MM-DD format');
    }
    if (input.amountDuePaise === undefined || !Number.isInteger(input.amountDuePaise) || input.amountDuePaise < 0) {
      errors.push('Amount due must be a non-negative integer in paise');
    }
    if (input.amountPaidPaise === undefined || !Number.isInteger(input.amountPaidPaise) || input.amountPaidPaise < 0) {
      errors.push('Amount paid must be a non-negative integer in paise');
    }
    if (input.deductionsPaise !== undefined && (!Number.isInteger(input.deductionsPaise) || input.deductionsPaise < 0)) {
      errors.push('Deductions must be a non-negative integer in paise if provided');
    }
    return { valid: errors.length === 0, errors };
  }
}

/**
 * 4. Evidence Metadata Repository with Domain Validation
 */
export class EvidenceRepository extends BaseSubcollectionRepository<EvidenceMetadata> {
  constructor() {
    super(SUBCOLLECTIONS.EVIDENCE);
  }

  public validate(input: Partial<EvidenceMetadata>): ValidationResult {
    const errors: string[] = [];
    const allowedTypes = [
      'audio_log',
      'wage_slip',
      'muster_roll',
      'diary_page',
      'chat_screenshot',
      'bank_sms',
      'attendance_register',
      'payment_receipt',
      'whatsapp_chat',
      'handwritten_diary',
      'identity_card',
      'other',
      'unrelated',
    ];
    if (!input.evidenceType || !allowedTypes.includes(input.evidenceType)) {
      errors.push(`Evidence type must be one of: ${allowedTypes.join(', ')}`);
    }
    const allowedSources = ['voice_recording', 'camera_upload', 'sms', 'manual', 'file_upload'];
    if (!input.source || !allowedSources.includes(input.source)) {
      errors.push(`Evidence source must be one of: ${allowedSources.join(', ')}`);
    }
    if (!input.mimeType || typeof input.mimeType !== 'string') {
      errors.push('MIME type is required (e.g. image/jpeg, audio/webm)');
    }
    if (input.sha256Hash && (typeof input.sha256Hash !== 'string' || input.sha256Hash.length !== 64)) {
      errors.push('SHA-256 hash must be a 64-character hexadecimal string');
    }
    return { valid: errors.length === 0, errors };
  }

  /**
   * Find an existing evidence record by its SHA-256 hash for a specific worker
   */
  public async findByHash(workerUid: string, sha256Hash: string): Promise<EvidenceMetadata | null> {
    if (!sha256Hash || typeof sha256Hash !== 'string') return null;
    const snapshot = await this.getSubcollectionRef(workerUid)
      .where('sha256Hash', '==', sha256Hash.trim().toLowerCase())
      .limit(1)
      .get();
    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as EvidenceMetadata;
  }

  /**
   * List and filter evidence records with optional documentType, search, and pagination
   */
  public async listFiltered(
    workerUid: string,
    options?: {
      documentType?: string;
      search?: string;
      limit?: number;
      startAfterId?: string;
    }
  ): Promise<PaginatedResult<EvidenceMetadata>> {
    const limit = Math.min(Math.max(options?.limit || 20, 1), 100);
    let query: Query = this.getSubcollectionRef(workerUid).orderBy('createdAt', 'desc');

    if (options?.startAfterId) {
      const startDoc = await this.getSubcollectionRef(workerUid).doc(options.startAfterId).get();
      if (startDoc.exists) {
        query = query.startAfter(startDoc);
      }
    }

    // Fetch batch (up to 100 docs to allow reliable in-memory filtering without requiring composite index deployment)
    const fetchLimit = options?.documentType && options.documentType !== 'all' ? 100 : limit + 1;
    const snapshot = await query.limit(fetchLimit).get();
    let items = snapshot.docs.map((doc: QueryDocumentSnapshot) => doc.data() as EvidenceMetadata);

    if (options?.documentType && options.documentType !== 'all') {
      const target = options.documentType.trim();
      items = items.filter((item: EvidenceMetadata) => item.evidenceType === target);
    }

    // Apply in-memory search filter if search term provided
    if (options?.search && options.search.trim()) {
      const term = options.search.trim().toLowerCase();
      items = items.filter((item: EvidenceMetadata) => {
        const confirmedEmployer =
          item.workerConfirmedData && typeof item.workerConfirmedData['employerName'] === 'string'
            ? item.workerConfirmedData['employerName']
            : '';
        const aiEmployer =
          item.aiExtractedData &&
          typeof item.aiExtractedData === 'object' &&
          'employerName' in item.aiExtractedData &&
          typeof (item.aiExtractedData as Record<string, unknown>)['employerName'] === 'string'
            ? String((item.aiExtractedData as Record<string, unknown>)['employerName'])
            : '';
        const empName = confirmedEmployer || aiEmployer || '';
        const notes = item.workerNotes || '';
        const fileName = item.originalFileName || '';
        const type = item.evidenceType || '';
        return (
          empName.toLowerCase().includes(term) ||
          notes.toLowerCase().includes(term) ||
          fileName.toLowerCase().includes(term) ||
          type.toLowerCase().includes(term)
        );
      });
    }

    const hasMore = items.length > limit;
    const resultDocs = hasMore ? items.slice(0, limit) : items;
    const lastId = resultDocs.length > 0 ? resultDocs[resultDocs.length - 1].id : undefined;

    return {
      items: resultDocs,
      total: resultDocs.length,
      hasMore,
      lastId,
    };
  }
}

/**
 * 5. Wage Discrepancy Repository with Domain Validation
 */
export class DiscrepancyRepository extends BaseSubcollectionRepository<WageDiscrepancy> {
  constructor() {
    super(SUBCOLLECTIONS.DISCREPANCIES);
  }

  public validate(input: Partial<WageDiscrepancy>): ValidationResult {
    const errors: string[] = [];
    const allowedTypes = ['below_statutory_minimum', 'unpaid_wages', 'unpaid_overtime', 'unlawful_deduction', 'delayed_payment'];
    if (!input.discrepancyType || !allowedTypes.includes(input.discrepancyType)) {
      errors.push(`Discrepancy type must be one of: ${allowedTypes.join(', ')}`);
    }
    if (input.calculatedStatutoryDuePaise === undefined || !Number.isInteger(input.calculatedStatutoryDuePaise) || input.calculatedStatutoryDuePaise < 0) {
      errors.push('Calculated statutory due must be a non-negative integer in paise');
    }
    if (input.actualDisbursedPaise === undefined || !Number.isInteger(input.actualDisbursedPaise) || input.actualDisbursedPaise < 0) {
      errors.push('Actual disbursed amount must be a non-negative integer in paise');
    }
    if (input.shortfallPaise === undefined || !Number.isInteger(input.shortfallPaise)) {
      errors.push('Shortfall must be an integer in paise');
    }
    return { valid: errors.length === 0, errors };
  }
}

/**
 * 6. Grievance Report Repository with Domain Validation
 */
export class GrievanceRepository extends BaseSubcollectionRepository<GrievanceReport> {
  constructor() {
    super(SUBCOLLECTIONS.GRIEVANCES);
  }

  public validate(input: Partial<GrievanceReport>): ValidationResult {
    const errors: string[] = [];
    if (!input.title || typeof input.title !== 'string' || input.title.trim().length < 5) {
      errors.push('Grievance title is required (at least 5 characters)');
    }
    const allowedAuthorities = ['labour_commissioner', 'dlsa_legal_aid', 'trade_union', 'police_station'];
    if (!input.targetAuthority || !allowedAuthorities.includes(input.targetAuthority)) {
      errors.push(`Target authority must be one of: ${allowedAuthorities.join(', ')}`);
    }
    if (!input.employerName || typeof input.employerName !== 'string') {
      errors.push('Employer name is required');
    }
    if (input.totalClaimPaise === undefined || !Number.isInteger(input.totalClaimPaise) || input.totalClaimPaise <= 0) {
      errors.push('Total claim must be a positive integer in paise');
    }
    if (!input.reportContent || typeof input.reportContent !== 'string' || input.reportContent.trim().length < 20) {
      errors.push('Grievance report content must be at least 20 characters');
    }
    return { valid: errors.length === 0, errors };
  }
}

// Export singleton repository instances
export const employmentRepository = new EmploymentRepository();
export const attendanceRepository = new AttendanceRepository();
export const paymentRepository = new PaymentRepository();
export const evidenceRepository = new EvidenceRepository();
export const discrepancyRepository = new DiscrepancyRepository();
export const grievanceRepository = new GrievanceRepository();
