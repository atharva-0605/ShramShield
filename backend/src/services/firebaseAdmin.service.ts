import { initializeApp, getApps, getApp, cert, applicationDefault, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getStorage, Storage } from 'firebase-admin/storage';
import { getAuth, Auth } from 'firebase-admin/auth';
import { config } from '../config';

export interface FirebaseConnectivityResult {
  success: boolean;
  configured: boolean;
  service: 'firestore' | 'storage';
  latencyMs: number;
  message?: string;
  error?: string;
}

class FirebaseAdminService {
  private app: App | null = null;
  private isInitialized = false;

  constructor() {
    this.initApp();
  }

  /**
   * Safe initialization of Firebase Admin SDK using available credential source.
   */
  private initApp(): void {
    if (getApps().length > 0) {
      this.app = getApp();
      this.isInitialized = true;
      return;
    }

    const { projectId, clientEmail, privateKey, storageBucket, serviceAccountPath } = config.firebase;

    // Check Option 1: Inline service account credentials
    if (projectId && clientEmail && privateKey) {
      try {
        this.app = initializeApp({
          credential: cert({
            projectId,
            clientEmail,
            privateKey,
          }),
          storageBucket: storageBucket || `${projectId}.appspot.com`,
        });
        this.isInitialized = true;
        console.log(`[Firebase Admin] Initialized with service account for project: ${projectId}`);
        return;
      } catch (err: unknown) {
        console.warn(`[Firebase Admin] Initialization failed with service account credentials:`, err);
      }
    }

    // Check Option 2: Application Default Credentials or service account file
    if (serviceAccountPath || process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      try {
        this.app = initializeApp({
          credential: applicationDefault(),
          storageBucket: storageBucket || undefined,
        });
        this.isInitialized = true;
        console.log(`[Firebase Admin] Initialized with Application Default Credentials`);
        return;
      } catch (err: unknown) {
        console.warn(`[Firebase Admin] Initialization with ADC failed:`, err);
      }
    }

    // Credentials not provided yet
    this.isInitialized = false;
  }

  public isConfigured(): boolean {
    return this.isInitialized && this.app !== null;
  }

  public getFirestore(): Firestore {
    if (!this.isConfigured()) {
      throw new Error('Firebase Admin is not configured. Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY');
    }
    return getFirestore(this.app!);
  }

  public getStorage(): Storage {
    if (!this.isConfigured()) {
      throw new Error('Firebase Admin is not configured. Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY');
    }
    return getStorage(this.app!);
  }

  public getAuth(): Auth {
    if (!this.isConfigured()) {
      throw new Error('Firebase Admin is not configured. Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY');
    }
    return getAuth(this.app!);
  }

  /**
   * Safe Firestore connectivity check (non-sensitive system check).
   */
  public async testFirestoreConnectivity(): Promise<FirebaseConnectivityResult> {
    const startTime = Date.now();

    if (!this.isConfigured()) {
      return {
        success: false,
        configured: false,
        service: 'firestore',
        latencyMs: 0,
        error: 'Firebase Admin credentials not configured',
      };
    }

    try {
      const db = this.getFirestore();
      const listPromise = db.listCollections();
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Firestore listCollections timed out after 5000ms')), 5000);
      });

      await Promise.race([listPromise, timeoutPromise]);
      const latencyMs = Date.now() - startTime;

      return {
        success: true,
        configured: true,
        service: 'firestore',
        latencyMs,
        message: 'Firestore connection verified successfully',
      };
    } catch (error: unknown) {
      const latencyMs = Date.now() - startTime;
      const message = error instanceof Error ? error.message : 'Firestore connection failed';
      return {
        success: false,
        configured: true,
        service: 'firestore',
        latencyMs,
        error: message,
      };
    }
  }

  /**
   * Safe Cloud Storage connectivity check (non-sensitive bucket check).
   */
  public async testStorageConnectivity(): Promise<FirebaseConnectivityResult> {
    const startTime = Date.now();

    if (!this.isConfigured()) {
      return {
        success: false,
        configured: false,
        service: 'storage',
        latencyMs: 0,
        error: 'Firebase Admin credentials not configured',
      };
    }

    try {
      const storage = this.getStorage();
      const bucket = storage.bucket();
      const existsPromise = bucket.exists();
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Storage bucket check timed out after 5000ms')), 5000);
      });

      const [exists] = await Promise.race([existsPromise, timeoutPromise]);
      const latencyMs = Date.now() - startTime;

      return {
        success: exists,
        configured: true,
        service: 'storage',
        latencyMs,
        message: exists ? 'Storage bucket exists and is reachable' : 'Storage bucket does not exist or is unreachable',
      };
    } catch (error: unknown) {
      const latencyMs = Date.now() - startTime;
      const message = error instanceof Error ? error.message : 'Storage connection failed';
      return {
        success: false,
        configured: true,
        service: 'storage',
        latencyMs,
        error: message,
      };
    }
  }
}

export const firebaseAdminService = new FirebaseAdminService();
export default firebaseAdminService;
