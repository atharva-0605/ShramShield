import type { WorkerProfile, WorkerProfileInput } from '../types/auth';
import { authService } from './auth.service';

export interface ProfileResponse {
  success: boolean;
  profile: WorkerProfile | null;
  isNewUser?: boolean;
  message?: string;
  error?: string;
}

export class ProfileService {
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
   * Fetch the current authenticated worker's profile
   */
  public async getProfile(): Promise<ProfileResponse> {
    const headers = await this.getAuthHeaders();
    const res = await fetch('/api/worker/profile', {
      method: 'GET',
      headers,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Failed to fetch profile (HTTP ${res.status})`);
    }

    return data;
  }

  /**
   * Create or update the authenticated worker's profile
   */
  public async saveProfile(input: WorkerProfileInput): Promise<ProfileResponse> {
    const headers = await this.getAuthHeaders();
    const res = await fetch('/api/worker/profile', {
      method: 'PUT',
      headers,
      body: JSON.stringify(input),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Failed to save profile (HTTP ${res.status})`);
    }

    return data;
  }
}

export const profileService = new ProfileService();
