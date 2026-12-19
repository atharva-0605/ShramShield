/**
 * ShramShield AI - Structured Employment Extraction Controller
 * Phase 3.2: Gemini Structured Employment Information Extraction
 */

import { Response } from 'express';
import { AuthenticatedRequest } from '../types/auth.types';
import { extractionService } from '../services/extraction.service';

export const extractEmploymentController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const workerUid = req.user?.uid;
    if (!workerUid) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Worker authentication is required to extract employment information.',
      });
      return;
    }

    const { transcript, preferredLanguage, referenceDate } = req.body;

    const validation = extractionService.validateExtractionRequest({
      transcript,
      preferredLanguage,
      referenceDate,
    });

    if (!validation.valid) {
      res.status(400).json({
        error: 'Bad Request',
        message: validation.error,
      });
      return;
    }

    const extractionResult = await extractionService.extractEmploymentInformation({
      transcript,
      preferredLanguage,
      referenceDate,
    });

    res.status(200).json({
      success: true,
      workerUid,
      data: extractionResult,
    });
  } catch (error: any) {
    console.error('Structured extraction controller error:', error);
    res.status(500).json({
      error: 'Extraction Failed',
      message: error.message || 'An error occurred while processing employment extraction.',
    });
  }
};
