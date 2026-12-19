/**
 * ShramShield AI - Evidence Extraction Controller
 * Phase 4.1: Multimodal Evidence Upload & Gemini AI Extraction
 */

import { Response } from 'express';
import { AuthenticatedRequest } from '../types/auth.types';
import { evidenceExtractionService } from '../services/evidenceExtraction.service';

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
}

export const evidenceController = new EvidenceController();
