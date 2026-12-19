/**
 * ShramShield AI - Wage Calculation Service (Frontend)
 * Phase 5.1: Deterministic Wage Calculation Engine
 */

import { authService } from './auth.service';
import type {
  WageCalculationQuery,
  WageCalculationResult,
  WageDiscrepancyItem,
  DiscrepancyDetectionResponse,
} from '../types/wageCalculation.types';

export class WagesService {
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
   * Deterministically calculates expected wages, deductions, actual payments,
   * and outstanding balances for an authenticated worker's employment agreement.
   */
  public async calculateWages(
    query: WageCalculationQuery
  ): Promise<WageCalculationResult> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/wages/calculate', {
      method: 'POST',
      headers,
      body: JSON.stringify(query),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to calculate wages');
    }

    return data.data;
  }

  /**
   * Run calculation and discrepancy detection with multilingual AI explanations
   */
  public async detectDiscrepancies(
    query: WageCalculationQuery
  ): Promise<DiscrepancyDetectionResponse> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/wages/discrepancies/detect', {
      method: 'POST',
      headers,
      body: JSON.stringify(query),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to detect wage discrepancies');
    }

    return data.data;
  }

  /**
   * List all saved discrepancies for the worker
   */
  public async listDiscrepancies(
    employmentId?: string
  ): Promise<WageDiscrepancyItem[]> {
    const headers = await this.getAuthHeaders();
    const url = employmentId
      ? `/api/wages/discrepancies?employmentId=${encodeURIComponent(employmentId)}`
      : '/api/wages/discrepancies';

    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to fetch discrepancies');
    }

    return data.data;
  }

  /**
   * Resolve an alert
   */
  public async resolveDiscrepancy(
    discrepancyId: string
  ): Promise<WageDiscrepancyItem> {
    const headers = await this.getAuthHeaders();

    const response = await fetch(`/api/wages/discrepancies/${encodeURIComponent(discrepancyId)}/resolve`, {
      method: 'PATCH',
      headers,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to resolve discrepancy');
    }

    return data.data;
  }
}

export const wagesService = new WagesService();
