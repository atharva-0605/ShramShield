/**
 * ShramShield AI - Extraction Client Service
 * Phase 3.2: Gemini Structured Employment Information Extraction
 */

import type { ExtractionRequest, ExtractionResponse } from '../types/extraction.types';

export class ExtractionService {
  private baseUrl = '/api/speech';

  /**
   * Extract structured employment records from transcript using authenticated backend endpoint.
   */
  public async extractEmploymentDetails(
    token: string,
    request: ExtractionRequest
  ): Promise<ExtractionResponse> {
    const response = await fetch(`${this.baseUrl}/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(request),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || data.error || 'Failed to extract employment information');
    }

    return data.data;
  }
}

export const extractionService = new ExtractionService();
