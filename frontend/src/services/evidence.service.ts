/**
 * ShramShield AI - Evidence Extraction Service (Frontend)
 * Phase 4.1: Multimodal Evidence Upload & Gemini AI Extraction
 */

import { authService } from './auth.service';
import type {
  EvidenceExtractionRequest,
  EvidenceAnalysisResponse,
  EvidenceAnalysisData,
} from '../types/evidence.types';

export class EvidenceService {
  private async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await authService.getIdToken();
    if (!token) {
      throw new Error('User is not authenticated. Please log in.');
    }
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Send an uploaded document (base64) to Gemini Multimodal AI for information extraction.
   * Document is processed in-memory and never permanently stored.
   */
  public async extractEvidence(
    request: EvidenceExtractionRequest
  ): Promise<EvidenceAnalysisData> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/evidence/extract', {
      method: 'POST',
      headers,
      body: JSON.stringify(request),
    });

    const data: EvidenceAnalysisResponse = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || `Evidence extraction failed (HTTP ${response.status})`
      );
    }

    return data.data;
  }
}

export const evidenceService = new EvidenceService();
