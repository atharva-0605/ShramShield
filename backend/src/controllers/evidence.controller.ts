/**
 * ShramShield AI - Evidence Controller
 * Phase 4.1 & 4.2: Multimodal Evidence Upload, Gemini AI Extraction, Confirmation & Vault
 */

import { Response } from 'express';
import { AuthenticatedRequest } from '../types/auth.types';
import { evidenceExtractionService } from '../services/evidenceExtraction.service';
import { evidenceConfirmationService } from '../services/evidenceConfirmation.service';

export class EvidenceController {
  /**
   * POST /api/evidence/extract
   * Analyzes multimodal documents (JPEG, PNG, WebP, PDF) in-memory using Gemini Multimodal AI.
   * Requires verified Firebase Auth token and explicit worker consent.
   */
  public async extractEvidence(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing or invalid worker authentication token.',
        });
        return;
      }

      const { fileBase64, fileName, mimeType, userConsent, preferredLanguage } =
        req.body;

      if (!userConsent) {
        res.status(400).json({
          success: false,
          error:
            'ConsentRequired: Explicit worker consent is required prior to analyzing documents with Gemini AI.',
        });
        return;
      }

      if (!fileBase64 || typeof fileBase64 !== 'string') {
        res.status(400).json({
          success: false,
          error:
            'InvalidPayload: Missing or invalid file payload. Base64 encoded document required.',
        });
        return;
      }

      const result = await evidenceExtractionService.extractEvidence({
        fileBase64,
        fileName: String(fileName || 'uploaded_document'),
        mimeType: String(mimeType || ''),
        userConsent: Boolean(userConsent),
        preferredLanguage:
          preferredLanguage && ['en', 'hi', 'mr'].includes(preferredLanguage)
            ? preferredLanguage
            : 'en',
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Evidence extraction failed.';
      res.status(400).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * POST /api/evidence/confirm
   * Confirms worker-reviewed evidence and persists metadata with SHA-256 duplicate detection.
   */
  public async confirmEvidence(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication',
        });
        return;
      }

      const result = await evidenceConfirmationService.confirmAndPersistEvidence(
        user.uid,
        req.body
      );

      res.status(result.isDuplicate ? 200 : 201).json(result);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to confirm and save evidence';
      res.status(400).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * GET /api/evidence
   * Lists saved evidence with optional documentType, search, and pagination
   */
  public async listEvidence(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication',
        });
        return;
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;
      const documentType = req.query.documentType as string | undefined;
      const search = req.query.search as string | undefined;
      const startAfterId = req.query.startAfterId as string | undefined;

      const result = await evidenceConfirmationService.listEvidence(user.uid, {
        limit,
        documentType,
        search,
        startAfterId,
      });

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to retrieve evidence list';
      res.status(500).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * GET /api/evidence/:id
   * Retrieves a single evidence record by ID
   */
  public async getEvidence(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication',
        });
        return;
      }

      const evidenceId = String(req.params.id);
      const record = await evidenceConfirmationService.getEvidenceById(
        user.uid,
        evidenceId
      );

      if (!record) {
        res.status(404).json({
          success: false,
          error: `Evidence record with ID ${evidenceId} not found`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: record,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to retrieve evidence record';
      res.status(500).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * PUT /api/evidence/:id
   * Updates evidence notes or linked record associations
   */
  public async updateEvidence(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication',
        });
        return;
      }

      const evidenceId = String(req.params.id);
      const updated = await evidenceConfirmationService.updateEvidence(
        user.uid,
        evidenceId,
        req.body
      );

      res.status(200).json({
        success: true,
        message: 'Evidence record updated successfully',
        data: updated,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to update evidence record';
      res.status(400).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * DELETE /api/evidence/:id
   * Deletes an evidence record and unlinks from associated records
   */
  public async deleteEvidence(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication',
        });
        return;
      }

      const evidenceId = String(req.params.id);
      const deleted = await evidenceConfirmationService.deleteEvidence(
        user.uid,
        evidenceId
      );

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: `Evidence record with ID ${evidenceId} not found`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Evidence record deleted successfully',
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete evidence record';
      res.status(500).json({
        success: false,
        error: message,
      });
    }
  }
}

export const evidenceController = new EvidenceController();

