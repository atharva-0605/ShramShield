/**
 * ShramShield AI - Evidence Confirmation & Persistence Service
 * Phase 4.2: Evidence Confirmation, Persistence & Employment Linking
 */

import {
  evidenceRepository,
  employmentRepository,
  attendanceRepository,
  paymentRepository,
  PaginatedResult,
} from '../repositories/firestore.repository';
import {
  ConfirmEvidenceRequest,
  ConfirmEvidenceResponse,
  EvidenceFilterQuery,
  UpdateEvidenceRequest,
} from '../types/evidence.types';
import { EvidenceMetadata } from '../types/schema.types';


export class EvidenceConfirmationService {
  /**
   * Confirms worker-reviewed evidence extraction and persists metadata in Firestore.
   * Performs SHA-256 duplicate detection and validates ownership of all linked records.
   */
  public async confirmAndPersistEvidence(
    workerUid: string,
    request: ConfirmEvidenceRequest
  ): Promise<ConfirmEvidenceResponse> {
    const cleanUid = workerUid.trim();
    if (!cleanUid) {
      throw new Error('Worker UID is required for evidence confirmation');
    }

    if (!request.sha256Hash || typeof request.sha256Hash !== 'string' || request.sha256Hash.length !== 64) {
      throw new Error('Valid 64-character SHA-256 cryptographic hash is required');
    }

    const cleanHash = request.sha256Hash.toLowerCase().trim();

    // 1. Duplicate Prevention by SHA-256 Hash
    const existing = await evidenceRepository.findByHash(cleanUid, cleanHash);
    if (existing) {
      return {
        success: true,
        message: 'This document has already been confirmed and saved to your Evidence Vault.',
        isDuplicate: true,
        evidenceId: existing.id,
        confirmedAt: existing.confirmedAt || existing.createdAt,
        evidence: existing,
      };
    }

    // 2. Validate Ownership of Linked Employment Record
    let validEmploymentId: string | undefined = undefined;
    if (request.employmentId && request.employmentId.trim()) {
      const trimmedEmpId = request.employmentId.trim();
      const emp = await employmentRepository.getById(cleanUid, trimmedEmpId);
      if (!emp) {
        throw new Error(`Linked employment record with ID ${trimmedEmpId} was not found or does not belong to this worker.`);
      }
      validEmploymentId = trimmedEmpId;
    }

    // 3. Validate Ownership of Linked Attendance Records
    const validAttendanceIds: string[] = [];
    if (Array.isArray(request.attendanceIds) && request.attendanceIds.length > 0) {
      for (const attId of request.attendanceIds) {
        const trimmed = String(attId).trim();
        if (!trimmed) continue;
        const att = await attendanceRepository.getById(cleanUid, trimmed);
        if (!att) {
          throw new Error(`Linked attendance record with ID ${trimmed} was not found or does not belong to this worker.`);
        }
        validAttendanceIds.push(trimmed);
      }
    }

    // 4. Validate Ownership of Linked Payment Records
    const validPaymentIds: string[] = [];
    if (Array.isArray(request.paymentIds) && request.paymentIds.length > 0) {
      for (const payId of request.paymentIds) {
        const trimmed = String(payId).trim();
        if (!trimmed) continue;
        const pay = await paymentRepository.getById(cleanUid, trimmed);
        if (!pay) {
          throw new Error(`Linked payment record with ID ${trimmed} was not found or does not belong to this worker.`);
        }
        validPaymentIds.push(trimmed);
      }
    }

    const now = new Date().toISOString();

    // 5. Construct Confirmed Evidence Metadata
    const evidencePayload: Omit<EvidenceMetadata, 'id' | 'createdAt' | 'updatedAt'> = {
      workerUid: cleanUid,
      evidenceType: request.documentType,
      source: request.source || 'file_upload',
      mimeType: request.mimeType || 'application/octet-stream',
      fileSizeBytes: request.fileSizeBytes,
      originalFileName: request.fileName || 'evidence_document',
      sha256Hash: cleanHash,
      retentionPolicy: 'In-memory processing only. Original file discarded immediately; zero persistent storage.',
      documentLegibility: request.documentLegibility || 'legible',
      confidence: request.confidence || 'medium',
      isEmploymentRelated: request.isEmploymentRelated !== false,
      employmentId: validEmploymentId,
      attendanceIds: validAttendanceIds.length > 0 ? validAttendanceIds : undefined,
      paymentIds: validPaymentIds.length > 0 ? validPaymentIds : undefined,
      aiExtractedData: request.aiExtractedData || {},
      workerConfirmedData: request.workerConfirmedData || {},
      hasWorkerEdits: Boolean(request.hasWorkerEdits),
      workerNotes: request.workerNotes?.trim() || undefined,
      rawOcrSnippet: request.rawOcrSnippet || undefined,
      extractionLimitations: request.limitations || undefined,
      missingFields: request.missingFields || undefined,
      verificationStatus: 'worker_confirmed', // Explicitly worker-confirmed; not independent legal verification
      confirmedAt: now,
    };

    // 6. Persist to Firestore
    const savedEvidence = await evidenceRepository.create(cleanUid, evidencePayload as any);

    // 7. Bidirectional Linking: Update linked employment/attendance/payment with this evidenceId
    if (validEmploymentId) {
      try {
        const emp = await employmentRepository.getById(cleanUid, validEmploymentId);
        if (emp) {
          const currentEvidenceIds = Array.isArray(emp.evidenceIds) ? emp.evidenceIds : [];
          if (!currentEvidenceIds.includes(savedEvidence.id)) {
            await employmentRepository.update(cleanUid, validEmploymentId, {
              evidenceIds: [...currentEvidenceIds, savedEvidence.id],
            });
          }
        }
      } catch (err) {
        console.warn(`[EvidenceConfirmationService] Failed to link evidence to employment ${validEmploymentId}:`, err);
      }
    }

    for (const attId of validAttendanceIds) {
      try {
        const att = await attendanceRepository.getById(cleanUid, attId);
        if (att) {
          const currentEvidenceIds = Array.isArray(att.evidenceIds) ? att.evidenceIds : [];
          if (!currentEvidenceIds.includes(savedEvidence.id)) {
            await attendanceRepository.update(cleanUid, attId, {
              evidenceIds: [...currentEvidenceIds, savedEvidence.id],
            });
          }
        }
      } catch (err) {
        console.warn(`[EvidenceConfirmationService] Failed to link evidence to attendance ${attId}:`, err);
      }
    }

    for (const payId of validPaymentIds) {
      try {
        const pay = await paymentRepository.getById(cleanUid, payId);
        if (pay) {
          const currentEvidenceIds = Array.isArray(pay.evidenceIds) ? pay.evidenceIds : [];
          if (!currentEvidenceIds.includes(savedEvidence.id)) {
            await paymentRepository.update(cleanUid, payId, {
              evidenceIds: [...currentEvidenceIds, savedEvidence.id],
            });
          }
        }
      } catch (err) {
        console.warn(`[EvidenceConfirmationService] Failed to link evidence to payment ${payId}:`, err);
      }
    }

    return {
      success: true,
      message: 'Evidence confirmed and saved to Evidence Vault successfully.',
      isDuplicate: false,
      evidenceId: savedEvidence.id,
      confirmedAt: now,
      evidence: savedEvidence,
    };
  }

  /**
   * List saved evidence records for a worker with optional filtering and search
   */
  public async listEvidence(
    workerUid: string,
    query?: EvidenceFilterQuery
  ): Promise<PaginatedResult<EvidenceMetadata>> {
    const cleanUid = workerUid.trim();
    return evidenceRepository.listFiltered(cleanUid, {
      documentType: query?.documentType,
      search: query?.search,
      limit: query?.limit,
      startAfterId: query?.startAfterId,
    });
  }

  /**
   * Retrieve a single evidence record by ID
   */
  public async getEvidenceById(
    workerUid: string,
    evidenceId: string
  ): Promise<EvidenceMetadata | null> {
    const cleanUid = workerUid.trim();
    return evidenceRepository.getById(cleanUid, evidenceId.trim());
  }

  /**
   * Update evidence notes, confirmed fields, or linked record associations
   */
  public async updateEvidence(
    workerUid: string,
    evidenceId: string,
    updates: UpdateEvidenceRequest
  ): Promise<EvidenceMetadata> {
    const cleanUid = workerUid.trim();
    const cleanEvidenceId = evidenceId.trim();

    const existing = await evidenceRepository.getById(cleanUid, cleanEvidenceId);
    if (!existing) {
      throw new Error(`Evidence record with ID ${cleanEvidenceId} not found`);
    }

    // Validate new employment link if provided
    let updatedEmploymentId = existing.employmentId;
    if (updates.employmentId !== undefined) {
      if (updates.employmentId && updates.employmentId.trim()) {
        const emp = await employmentRepository.getById(cleanUid, updates.employmentId.trim());
        if (!emp) {
          throw new Error(`Linked employment record with ID ${updates.employmentId} was not found or does not belong to this worker.`);
        }
        updatedEmploymentId = updates.employmentId.trim();
      } else {
        updatedEmploymentId = undefined;
      }
    }

    // Validate new attendance links if provided
    let updatedAttendanceIds = existing.attendanceIds;
    if (updates.attendanceIds !== undefined) {
      const validAtt: string[] = [];
      for (const id of updates.attendanceIds) {
        const trimmed = String(id).trim();
        if (!trimmed) continue;
        const att = await attendanceRepository.getById(cleanUid, trimmed);
        if (!att) {
          throw new Error(`Linked attendance record with ID ${trimmed} was not found or does not belong to this worker.`);
        }
        validAtt.push(trimmed);
      }
      updatedAttendanceIds = validAtt.length > 0 ? validAtt : undefined;
    }

    // Validate new payment links if provided
    let updatedPaymentIds = existing.paymentIds;
    if (updates.paymentIds !== undefined) {
      const validPay: string[] = [];
      for (const id of updates.paymentIds) {
        const trimmed = String(id).trim();
        if (!trimmed) continue;
        const pay = await paymentRepository.getById(cleanUid, trimmed);
        if (!pay) {
          throw new Error(`Linked payment record with ID ${trimmed} was not found or does not belong to this worker.`);
        }
        validPay.push(trimmed);
      }
      updatedPaymentIds = validPay.length > 0 ? validPay : undefined;
    }

    const payload: Partial<EvidenceMetadata> = {};
    if (updates.workerNotes !== undefined) payload.workerNotes = updates.workerNotes.trim();
    if (updates.workerConfirmedData !== undefined) payload.workerConfirmedData = updates.workerConfirmedData;
    if (updates.employmentId !== undefined) payload.employmentId = updatedEmploymentId;
    if (updates.attendanceIds !== undefined) payload.attendanceIds = updatedAttendanceIds;
    if (updates.paymentIds !== undefined) payload.paymentIds = updatedPaymentIds;

    const updated = await evidenceRepository.update(cleanUid, cleanEvidenceId, payload);

    // Sync employment bidirectional linking if employmentId changed
    if (existing.employmentId !== updatedEmploymentId) {
      if (existing.employmentId) {
        try {
          const oldEmp = await employmentRepository.getById(cleanUid, existing.employmentId);
          if (oldEmp && Array.isArray(oldEmp.evidenceIds)) {
            await employmentRepository.update(cleanUid, existing.employmentId, {
              evidenceIds: oldEmp.evidenceIds.filter((id) => id !== cleanEvidenceId),
            });
          }
        } catch (err) {
          console.warn('[EvidenceConfirmationService] Error unlinking from old employment:', err);
        }
      }
      if (updatedEmploymentId) {
        try {
          const newEmp = await employmentRepository.getById(cleanUid, updatedEmploymentId);
          if (newEmp) {
            const list = Array.isArray(newEmp.evidenceIds) ? newEmp.evidenceIds : [];
            if (!list.includes(cleanEvidenceId)) {
              await employmentRepository.update(cleanUid, updatedEmploymentId, {
                evidenceIds: [...list, cleanEvidenceId],
              });
            }
          }
        } catch (err) {
          console.warn('[EvidenceConfirmationService] Error linking to new employment:', err);
        }
      }
    }

    return updated;
  }

  /**
   * Delete an evidence record and unlink it from any associated employments, attendance, or payments
   */
  public async deleteEvidence(
    workerUid: string,
    evidenceId: string
  ): Promise<boolean> {
    const cleanUid = workerUid.trim();
    const cleanEvidenceId = evidenceId.trim();

    const existing = await evidenceRepository.getById(cleanUid, cleanEvidenceId);
    if (!existing) {
      return false;
    }

    // Clean up references in linked employment
    if (existing.employmentId) {
      try {
        const emp = await employmentRepository.getById(cleanUid, existing.employmentId);
        if (emp && Array.isArray(emp.evidenceIds)) {
          await employmentRepository.update(cleanUid, existing.employmentId, {
            evidenceIds: emp.evidenceIds.filter((id) => id !== cleanEvidenceId),
          });
        }
      } catch (err) {
        console.warn('[EvidenceConfirmationService] Error unlinking evidence on delete from employment:', err);
      }
    }

    // Clean up references in linked attendance records
    if (Array.isArray(existing.attendanceIds)) {
      for (const attId of existing.attendanceIds) {
        try {
          const att = await attendanceRepository.getById(cleanUid, attId);
          if (att && Array.isArray(att.evidenceIds)) {
            await attendanceRepository.update(cleanUid, attId, {
              evidenceIds: att.evidenceIds.filter((id) => id !== cleanEvidenceId),
            });
          }
        } catch (err) {
          console.warn('[EvidenceConfirmationService] Error unlinking evidence on delete from attendance:', err);
        }
      }
    }

    // Clean up references in linked payment records
    if (Array.isArray(existing.paymentIds)) {
      for (const payId of existing.paymentIds) {
        try {
          const pay = await paymentRepository.getById(cleanUid, payId);
          if (pay && Array.isArray(pay.evidenceIds)) {
            await paymentRepository.update(cleanUid, payId, {
              evidenceIds: pay.evidenceIds.filter((id) => id !== cleanEvidenceId),
            });
          }
        } catch (err) {
          console.warn('[EvidenceConfirmationService] Error unlinking evidence on delete from payment:', err);
        }
      }
    }

    // Delete record from Firestore
    return evidenceRepository.delete(cleanUid, cleanEvidenceId);
  }
}

export const evidenceConfirmationService = new EvidenceConfirmationService();
