/**
 * ShramShield AI - Isolated Evaluator Demo Sandbox Service (Frontend)
 * Phase 9.4.1
 */

import { authService } from './auth.service';

export interface DemoStartResponse {
  success: boolean;
  demoUid: string;
  customToken: string;
  expiresAt: string;
  employmentId: string;
  scenario: {
    workerName: string;
    employerName: string;
    occupation: string;
    location: string;
    dailyWageRupees: number;
    regularHoursPerDay: number;
    overtimeRateRupees: number;
    totalDays: number;
    regularHours: number;
    overtimeHours: number;
    regularWagesRupees: number;
    overtimeWagesRupees: number;
    totalExpectedRupees: number;
    receivedRupees: number;
    promisedRupees: number;
    shortfallRupees: number;
  };
}

export interface DemoRestartResponse {
  success: boolean;
  employmentId: string;
  expiresAt: string;
}

export class DemoService {
  public async startDemo(): Promise<DemoStartResponse> {
    const res = await fetch('/api/demo/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Unable to start interactive demo session. Please try again.');
    }
    const payload = data.data || data;
    return {
      success: true,
      ...payload,
    };
  }

  public async restartDemo(): Promise<DemoRestartResponse> {
    const token = await authService.getIdToken();
    if (!token) throw new Error('Demo session expired. Please start a new demo.');
    const res = await fetch('/api/demo/restart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Unable to restart demo sandbox.');
    }
    const payload = data.data || data;
    return {
      success: true,
      ...payload,
    };
  }

  public async exitDemo(): Promise<void> {
    const token = await authService.getIdToken();
    if (!token) return;
    await fetch('/api/demo/exit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }).catch(() => {
      // Best-effort cleanup; backend TTL also cleans expired demo sessions
    });
  }
}

export const demoService = new DemoService();
