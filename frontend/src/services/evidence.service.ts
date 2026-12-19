/**
 * ShramShield AI - Evidence Extraction Service (Frontend)
 * Phase 4.1: Multimodal Evidence Upload & Gemini AI Extraction
 */

import { authService } from './auth.service';
import type {
  EvidenceExtractionRequest,
  EvidenceAnalysisResponse,
  EvidenceAnalysisData,
  ConfirmEvidenceRequest,
  ConfirmEvidenceResponse,
  SavedEvidenceItem,
  EvidenceFilterQuery,
  EvidenceListResponse,
  UpdateEvidenceRequest,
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

  /**
   * Confirms worker-reviewed evidence and saves metadata to Evidence Vault
   */
  public async confirmEvidence(
    request: ConfirmEvidenceRequest
  ): Promise<ConfirmEvidenceResponse> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/evidence/confirm', {
      method: 'POST',
      headers,
      body: JSON.stringify(request),
    });

    const data: ConfirmEvidenceResponse = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || `Failed to confirm evidence (HTTP ${response.status})`
      );
    }

    return data;
  }

  /**
   * List saved evidence records from the Evidence Vault
   */
  public async getEvidenceList(
    query?: EvidenceFilterQuery
  ): Promise<{ items: SavedEvidenceItem[]; total: number; hasMore: boolean }> {
    const headers = await this.getAuthHeaders();

    const params = new URLSearchParams();
    if (query?.documentType && query.documentType !== 'all') {
      params.append('documentType', query.documentType);
    }
    if (query?.search && query.search.trim()) {
      params.append('search', query.search.trim());
    }
    if (query?.limit) {
      params.append('limit', String(query.limit));
    }
    if (query?.startAfterId) {
      params.append('startAfterId', query.startAfterId);
    }

    const url = `/api/evidence${params.toString() ? `?${params.toString()}` : ''}`;
    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    const data: EvidenceListResponse = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || `Failed to load evidence records (HTTP ${response.status})`
      );
    }

    return data.data;
  }

  /**
   * Get single evidence record by ID
   */
  public async getEvidenceById(id: string): Promise<SavedEvidenceItem> {
    const headers = await this.getAuthHeaders();

    const response = await fetch(`/api/evidence/${id}`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || `Failed to retrieve evidence record (HTTP ${response.status})`
      );
    }

    return data.data;
  }

  /**
   * Update evidence record notes or linked employment
   */
  public async updateEvidence(
    id: string,
    updates: UpdateEvidenceRequest
  ): Promise<SavedEvidenceItem> {
    const headers = await this.getAuthHeaders();

    const response = await fetch(`/api/evidence/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || `Failed to update evidence record (HTTP ${response.status})`
      );
    }

    return data.data;
  }

  /**
   * Delete evidence record from vault
   */
  public async deleteEvidence(id: string): Promise<boolean> {
    const headers = await this.getAuthHeaders();

    const response = await fetch(`/api/evidence/${id}`, {
      method: 'DELETE',
      headers,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.error || `Failed to delete evidence record (HTTP ${response.status})`
      );
    }

    return true;
  }
}


export const evidenceService = new EvidenceService();
