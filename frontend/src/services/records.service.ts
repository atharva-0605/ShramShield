/**
 * ShramShield AI - Records & Employment Management Service (Frontend)
 * Phase 3.3: Worker Confirmation, Persistent Storage & Employment Management
 */

import { authService } from './auth.service';
import type {
  BatchConfirmationRequest,
  BatchConfirmationResponse,
  RecordsSummaryResponse,
  EmploymentRecord,
  AttendanceRecord,
  PaymentRecord,
  ListResponse,
} from '../types/records.types';

export class RecordsService {
  private async getAuthHeaders(explicitToken?: string | null): Promise<Record<string, string>> {
    const token = explicitToken || (await authService.getIdToken());
    if (!token) {
      throw new Error('User is not authenticated. Please log in.');
    }
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Confirm and save employment, attendance, and/or payment records atomically
   */
  public async confirmBatch(
    request: BatchConfirmationRequest,
    explicitToken?: string | null
  ): Promise<BatchConfirmationResponse> {
    const headers = await this.getAuthHeaders(explicitToken);
    const res = await fetch('/api/records/confirm', {
      method: 'POST',
      headers,
      body: JSON.stringify(request),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Failed to confirm and save records (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Fetch aggregate summary of records for dashboard and metrics
   */
  public async getSummary(explicitToken?: string | null): Promise<RecordsSummaryResponse> {
    const headers = await this.getAuthHeaders(explicitToken);
    const res = await fetch('/api/records/summary', {
      method: 'GET',
      headers,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Failed to load records summary (HTTP ${res.status})`);
    }

    return data.summary;
  }

  // =========================================================================
  // EMPLOYMENT AGREEMENTS
  // =========================================================================

  public async getEmployments(
    limit = 50,
    explicitToken?: string | null
  ): Promise<ListResponse<EmploymentRecord>> {
    const headers = await this.getAuthHeaders(explicitToken);
    const res = await fetch(`/api/records/employments?limit=${limit}`, {
      method: 'GET',
      headers,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch employment agreements');
    // Normalize gracefully whether backend returns { data: { items } } or { items }
    const payload = data.data || data;
    return {
      items: Array.isArray(payload?.items) ? payload.items : [],
      total: typeof payload?.total === 'number' ? payload.total : 0,
      hasMore: Boolean(payload?.hasMore),
      lastId: payload?.lastId,
    };
  }

  public async updateEmployment(
    id: string,
    updates: Partial<EmploymentRecord>
  ): Promise<EmploymentRecord> {
    const headers = await this.getAuthHeaders();
    const res = await fetch(`/api/records/employments/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update employment agreement');
    return data.data;
  }

  public async deleteEmployment(id: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const res = await fetch(`/api/records/employments/${id}`, {
      method: 'DELETE',
      headers,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete employment agreement');
  }

  // =========================================================================
  // ATTENDANCE RECORDS
  // =========================================================================

  public async getAttendance(limit = 50): Promise<ListResponse<AttendanceRecord>> {
    const headers = await this.getAuthHeaders();
    const res = await fetch(`/api/records/attendance?limit=${limit}`, {
      method: 'GET',
      headers,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch attendance records');
    return data.data;
  }

  public async updateAttendance(
    id: string,
    updates: Partial<AttendanceRecord>
  ): Promise<AttendanceRecord> {
    const headers = await this.getAuthHeaders();
    const res = await fetch(`/api/records/attendance/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update attendance record');
    return data.data;
  }

  public async deleteAttendance(id: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const res = await fetch(`/api/records/attendance/${id}`, {
      method: 'DELETE',
      headers,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete attendance record');
  }

  // =========================================================================
  // PAYMENT RECORDS
  // =========================================================================

  public async getPayments(limit = 50): Promise<ListResponse<PaymentRecord>> {
    const headers = await this.getAuthHeaders();
    const res = await fetch(`/api/records/payments?limit=${limit}`, {
      method: 'GET',
      headers,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to fetch payment records');
    return data.data;
  }

  public async updatePayment(
    id: string,
    updates: Partial<PaymentRecord>
  ): Promise<PaymentRecord> {
    const headers = await this.getAuthHeaders();
    const res = await fetch(`/api/records/payments/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update payment record');
    return data.data;
  }

  public async deletePayment(id: string): Promise<void> {
    const headers = await this.getAuthHeaders();
    const res = await fetch(`/api/records/payments/${id}`, {
      method: 'DELETE',
      headers,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to delete payment record');
  }
}

export const recordsService = new RecordsService();
