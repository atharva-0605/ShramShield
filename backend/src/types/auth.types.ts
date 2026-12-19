import { Request } from 'express';

export type SupportedLanguage = 'en' | 'hi' | 'mr';

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  emailVerified?: boolean;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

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
