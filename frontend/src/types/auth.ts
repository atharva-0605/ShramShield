export type SupportedLanguage = 'en' | 'hi' | 'mr';

export interface WorkerProfileInput {
  fullName: string;
  preferredLanguage: SupportedLanguage;
  state: string;
  district: string;
  occupation: string;
  phone?: string;
  emergencyContact?: string;
  experienceYears?: number;
}

export interface WorkerProfile extends WorkerProfileInput {
  uid: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: {
    uid: string;
    email: string | null;
    emailVerified: boolean;
  } | null;
  profile: WorkerProfile | null;
  loading: boolean;
  profileLoading: boolean;
  error: string | null;
  isNewUser: boolean;
}
