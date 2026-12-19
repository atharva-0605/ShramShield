import { Request, Response } from 'express';
import { geminiService } from '../services/gemini.service';
import { firebaseAdminService } from '../services/firebaseAdmin.service';

export const getReadinessStatus = async (_req: Request, res: Response): Promise<void> => {
  const timestamp = new Date().toISOString();

  // Test Gemini API connectivity
  const geminiCheck = await geminiService.testConnectivity();

  // Test Firebase Admin connectivity (Auth & Firestore live checks, Storage deferred)
  const authCheck = await firebaseAdminService.testAuthConnectivity();
  const firestoreCheck = await firebaseAdminService.testFirestoreConnectivity();
  const storageCheck = await firebaseAdminService.testStorageConnectivity();

  const geminiReady = geminiCheck.success;
  const firebaseReady = authCheck.success && firestoreCheck.success;
  // Required services for Phase 1.2 readiness: Gemini API, Firebase Auth, and Firestore
  const overallReady = geminiReady && firebaseReady;

  const responsePayload = {
    service: 'ShramShield AI Readiness API',
    version: '0.1.0',
    timestamp,
    services: {
      gemini: {
        configured: geminiService.isConfigured(),
        model: geminiService.getModelName(),
        connected: geminiCheck.success,
        latencyMs: geminiCheck.latencyMs,
        ...(geminiCheck.error && { error: geminiCheck.error }),
      },
      firebase: {
        adminConfigured: firebaseAdminService.isConfigured(),
        auth: {
          configured: authCheck.configured,
          connected: authCheck.success,
          latencyMs: authCheck.latencyMs,
          ...(authCheck.message && { message: authCheck.message }),
          ...(authCheck.error && { error: authCheck.error }),
        },
        firestore: {
          configured: firestoreCheck.configured,
          connected: firestoreCheck.success,
          latencyMs: firestoreCheck.latencyMs,
          roundtrip: {
            write: firestoreCheck.writeOk ?? false,
            read: firestoreCheck.readOk ?? false,
            delete: firestoreCheck.deleteOk ?? false,
          },
          ...(firestoreCheck.message && { message: firestoreCheck.message }),
          ...(firestoreCheck.error && { error: firestoreCheck.error }),
        },
        storage: {
          status: 'deferred',
          deferred: true,
          optional: true,
          targetPhase: 'Stage 4',
          message: storageCheck.message || 'Cloud Storage deferred to Stage 4 (free Spark plan)',
        },
      },
    },
    status: {
      geminiReady,
      firebaseReady,
      storageDeferred: true,
      overallReady,
    },
  };

  res.status(overallReady ? 200 : 503).json(responsePayload);
};
