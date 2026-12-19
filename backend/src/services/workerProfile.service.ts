import { firebaseAdminService } from './firebaseAdmin.service';
import { WorkerProfile, WorkerProfileInput, SupportedLanguage } from '../types/auth.types';

const ALLOWED_LANGUAGES: SupportedLanguage[] = ['en', 'hi', 'mr'];
const WORKERS_COLLECTION = 'workers';

export class WorkerProfileService {
  /**
   * Validate worker profile input fields
   */
  public validateProfileInput(input: Partial<WorkerProfileInput>): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    if (!input.fullName || typeof input.fullName !== 'string' || input.fullName.trim().length < 2) {
      errors.push('Full name is required and must be at least 2 characters long');
    }

    if (!input.preferredLanguage || !ALLOWED_LANGUAGES.includes(input.preferredLanguage as SupportedLanguage)) {
      errors.push('Preferred language must be one of: en (English), hi (Hindi), mr (Marathi)');
    }

    if (!input.state || typeof input.state !== 'string' || input.state.trim().length < 2) {
      errors.push('State is required');
    }

    if (!input.district || typeof input.district !== 'string' || input.district.trim().length < 2) {
      errors.push('District is required');
    }

    if (!input.occupation || typeof input.occupation !== 'string' || input.occupation.trim().length < 2) {
      errors.push('Occupation is required');
    }

    // Optional phone validation if provided
    if (input.phone && (typeof input.phone !== 'string' || input.phone.trim().length < 10)) {
      errors.push('Phone number must be at least 10 digits if provided');
    }

    // Optional experience validation if provided
    if (input.experienceYears !== undefined && (typeof input.experienceYears !== 'number' || input.experienceYears < 0)) {
      errors.push('Experience years must be a positive number if provided');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Retrieve a worker's profile by UID
   */
  public async getProfile(uid: string): Promise<WorkerProfile | null> {
    const firestore = firebaseAdminService.getFirestore();
    const docRef = firestore.collection(WORKERS_COLLECTION).doc(uid);
    const snapshot = await docRef.get();

    if (!snapshot.exists) {
      return null;
    }

    return snapshot.data() as WorkerProfile;
  }

  /**
   * Create or update a worker's profile
   */
  public async saveProfile(
    uid: string,
    email: string,
    input: WorkerProfileInput
  ): Promise<WorkerProfile> {
    const validation = this.validateProfileInput(input);
    if (!validation.valid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    const firestore = firebaseAdminService.getFirestore();
    const docRef = firestore.collection(WORKERS_COLLECTION).doc(uid);
    const existingDoc = await docRef.get();

    const now = new Date().toISOString();
    const createdAt = existingDoc.exists ? existingDoc.data()?.createdAt || now : now;

    const profileData: WorkerProfile = {
      uid,
      email: email || existingDoc.data()?.email || '',
      fullName: input.fullName.trim(),
      preferredLanguage: input.preferredLanguage,
      state: input.state.trim(),
      district: input.district.trim(),
      occupation: input.occupation.trim(),
      phone: input.phone?.trim() || undefined,
      emergencyContact: input.emergencyContact?.trim() || undefined,
      experienceYears: input.experienceYears,
      createdAt,
      updatedAt: now,
    };

    // Remove undefined values for Firestore
    const sanitizedData = Object.fromEntries(
      Object.entries(profileData).filter(([_, v]) => v !== undefined)
    ) as WorkerProfile;

    await docRef.set(sanitizedData, { merge: true });
    return sanitizedData;
  }
}

export const workerProfileService = new WorkerProfileService();
