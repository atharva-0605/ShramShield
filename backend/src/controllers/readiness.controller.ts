import { Request, Response } from 'express';
import { geminiService } from '../services/gemini.service';
import { firebaseAdminService } from '../services/firebaseAdmin.service';

export const getReadinessStatus = async (_req: Request, res: Response): Promise<void> => {
  const timestamp = new Date().toISOString();

  // Test Gemini API connectivity
  const geminiCheck = await geminiService.testConnectivity();

  // Test Firebase Admin connectivity
  const firestoreCheck = await firebaseAdminService.testFirestoreConnectivity();
  const storageCheck = await firebaseAdminService.testStorageConnectivity();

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
        firestore: {
          configured: firestoreCheck.configured,
          connected: firestoreCheck.success,
          latencyMs: firestoreCheck.latencyMs,
          ...(firestoreCheck.error && { error: firestoreCheck.error }),
        },
        storage: {
          configured: storageCheck.configured,
          connected: storageCheck.success,
          latencyMs: storageCheck.latencyMs,
          ...(storageCheck.error && { error: storageCheck.error }),
        },
      },
    },
    status: {
      geminiReady: geminiCheck.success,
      firebaseReady: firestoreCheck.success && storageCheck.success,
      overallReady: geminiCheck.success, // Minimum required for conversational AI
    },
  };

  // Return HTTP 200 even if some integrations are pending configuration
  res.status(200).json(responsePayload);
};
