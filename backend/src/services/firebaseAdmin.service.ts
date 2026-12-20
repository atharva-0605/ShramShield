import { initializeApp, getApps, getApp, cert, applicationDefault, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { getStorage, Storage } from 'firebase-admin/storage';
import { getAuth, Auth } from 'firebase-admin/auth';
import { config } from '../config';

export interface FirebaseConnectivityResult {
  success: boolean;
  configured: boolean;
  service: 'firestore' | 'storage' | 'auth';
  latencyMs: number;
  message?: string;
  error?: string;
  deferred?: boolean;
}

export interface FirestoreRoundtripResult extends FirebaseConnectivityResult {
  writeOk?: boolean;
  readOk?: boolean;
  deleteOk?: boolean;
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
  public initApp(): void {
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
    if (!this.app) {
      this.initApp();
    }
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
   * Live Authentication connectivity check.
   */
  public async testAuthConnectivity(): Promise<FirebaseConnectivityResult> {
    const startTime = Date.now();

    if (!this.isConfigured()) {
      return {
        success: false,
        configured: false,
        service: 'auth',
        latencyMs: 0,
        error: 'Firebase Admin credentials not configured',
      };
    }

    try {
      const auth = this.getAuth();
      const authTimeoutMs = 12000;
      const listPromise = auth.listUsers(1);
      let timer: NodeJS.Timeout | undefined;
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error(`Firebase Auth listUsers timed out after ${authTimeoutMs}ms`)),
          authTimeoutMs
        );
      });

      try {
        await Promise.race([listPromise, timeoutPromise]);
      } finally {
        if (timer) clearTimeout(timer);
      }
      const latencyMs = Date.now() - startTime;

      return {
        success: true,
        configured: true,
        service: 'auth',
        latencyMs,
        message: 'Firebase Authentication verified successfully',
      };
    } catch (error: unknown) {
      const latencyMs = Date.now() - startTime;
      const message = error instanceof Error ? error.message : 'Firebase Auth check failed';
      return {
        success: false,
        configured: true,
        service: 'auth',
        latencyMs,
        error: message,
      };
    }
  }

  /**
   * Firestore write/read/delete roundtrip connectivity test using a temporary non-sensitive record.
   */
  public async testFirestoreConnectivity(): Promise<FirestoreRoundtripResult> {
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

    const testDocId = `probe_${Date.now()}`;
    const testData = {
      test: 'shramshield_connectivity_probe',
      probeId: testDocId,
      createdAt: new Date().toISOString(),
    };

    try {
      const db = this.getFirestore();
      const docRef = db.collection('_connectivity_probes').doc(testDocId);

      // Step 1: Write
      const writePromise = docRef.set(testData);
      const writeTimeout = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Firestore write timed out after 5000ms')), 5000);
      });
      await Promise.race([writePromise, writeTimeout]);
      const writeOk = true;

      // Step 2: Read
      const readPromise = docRef.get();
      const readTimeout = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Firestore read timed out after 5000ms')), 5000);
      });
      const snap = await Promise.race([readPromise, readTimeout]);
      const readOk = snap.exists && snap.data()?.probeId === testDocId;

      // Step 3: Delete (cleanup)
      const deletePromise = docRef.delete();
      const deleteTimeout = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Firestore delete timed out after 5000ms')), 5000);
      });
      await Promise.race([deletePromise, deleteTimeout]);
      const deleteOk = true;

      const latencyMs = Date.now() - startTime;

      return {
        success: writeOk && readOk && deleteOk,
        configured: true,
        service: 'firestore',
        latencyMs,
        writeOk,
        readOk,
        deleteOk,
        message: 'Firestore write, read, and delete verified successfully',
      };
    } catch (error: unknown) {
      const latencyMs = Date.now() - startTime;
      const message = error instanceof Error ? error.message : 'Firestore connectivity check failed';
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
   * Cloud Storage connectivity status.
   * On Firebase Spark (free) plan, persistent Cloud Storage is unavailable and deferred to Stage 4.
   */
  public async testStorageConnectivity(): Promise<FirebaseConnectivityResult> {
    return {
      success: true,
      configured: false,
      service: 'storage',
      latencyMs: 0,
      deferred: true,
      message: 'Cloud Storage deferred to Stage 4 (free Spark plan)',
    };
  }
}

export const firebaseAdminService = new FirebaseAdminService();
export default firebaseAdminService;
