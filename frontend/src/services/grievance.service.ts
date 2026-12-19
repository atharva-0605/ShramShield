/**
 * ShramShield AI - Grievance Service (Frontend)
 * Stage 7: AI Grievance Assistance & PDF Generation
 */

import { authService } from './auth.service';
import type {
  GrievanceDraftRequest,
  GrievanceDraftResponse,
  GrievanceRecord,
} from '../types/grievance.types';

export class GrievanceService {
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
   * Request Gemini to draft a structured, grounded grievance petition
   */
  public async generateDraft(params: GrievanceDraftRequest): Promise<GrievanceDraftResponse> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/grievances/generate-draft', {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to generate grievance draft');
    }

    return data.data;
  }

  /**
   * Save confirmed or edited grievance draft to Firestore
   */
  public async createGrievance(record: Partial<GrievanceRecord>): Promise<GrievanceRecord> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/grievances', {
      method: 'POST',
      headers,
      body: JSON.stringify(record),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to save grievance');
    }

    return data.data;
  }

  /**
   * List saved grievances
   */
  public async getGrievances(): Promise<GrievanceRecord[]> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/grievances', {
      method: 'GET',
      headers,
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to load grievances');
    }

    return data.data || [];
  }

  /**
   * Get single grievance
   */
  public async getGrievance(id: string): Promise<GrievanceRecord> {
    const headers = await this.getAuthHeaders();

    const response = await fetch(`/api/grievances/${encodeURIComponent(id)}`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to load grievance');
    }

    return data.data;
  }

  /**
   * Update existing grievance
   */
  public async updateGrievance(id: string, updates: Partial<GrievanceRecord>): Promise<GrievanceRecord> {
    const headers = await this.getAuthHeaders();

    const response = await fetch(`/api/grievances/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to update grievance');
    }

    return data.data;
  }

  /**
   * Delete grievance
   */
  public async deleteGrievance(id: string): Promise<void> {
    const headers = await this.getAuthHeaders();

    const response = await fetch(`/api/grievances/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers,
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to delete grievance');
    }
  }

  /**
   * Download generated grievance PDF
   */
  public async downloadPdf(id: string, filename?: string): Promise<void> {
    const token = await authService.getIdToken();
    if (!token) {
      throw new Error('User is not authenticated');
    }

    const response = await fetch(`/api/grievances/${encodeURIComponent(id)}/pdf`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to download PDF document');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `ShramShield-Grievance-${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }
}

export const grievanceService = new GrievanceService();
