import { Request, Response } from 'express';
import { geminiService } from '../services/gemini.service';
import { firebaseAdminService } from '../services/firebaseAdmin.service';

interface CachedReadiness {
  payload: any;
  statusCode: number;
  timestampMs: number;
}

// In-memory cache for readiness checks (60 seconds TTL) to prevent expensive Gemini API rate limit exhaustion
const CACHE_TTL_MS = 60 * 1000;
let cachedReadiness: CachedReadiness | null = null;

export const getReadinessStatus = async (req: Request, res: Response): Promise<void> => {
  const forceQuery = req.query.force === 'true';
  const forceKey = (req.headers['x-readiness-key'] as string) || (req.query.key as string);
  const configuredForceKey = process.env.READINESS_FORCE_KEY || 'shramshield-admin-dev';
  const now = Date.now();

  let forceRefresh = false;
  if (forceQuery) {
    if (forceKey !== configuredForceKey) {
      res.status(403).json({
        error: 'Forbidden',
        message: 'Readiness force-refresh override requires administrative authorization via X-Readiness-Key or key parameter.',
      });
      return;
    }

    // Rate-limit force-refresh to at most once per 15 seconds to protect Gemini API quota
    if (cachedReadiness && now - cachedReadiness.timestampMs < 15000) {
      res.status(429).json({
        error: 'Too Many Requests',
        message: 'Readiness force-refresh is rate-limited. Please wait at least 15 seconds between live probes.',
        cacheAgeMs: now - cachedReadiness.timestampMs,
      });
      return;
    }
    forceRefresh = true;
  }

  // Return cached result if valid and not forced
  if (!forceRefresh && cachedReadiness && now - cachedReadiness.timestampMs < CACHE_TTL_MS) {
    const ageMs = now - cachedReadiness.timestampMs;
    res.status(cachedReadiness.statusCode).json({
      ...cachedReadiness.payload,
      cached: true,
      cacheAgeMs: ageMs,
      cacheTtlMs: CACHE_TTL_MS,
    });
    return;
  }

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
    cached: false,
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

  const statusCode = overallReady ? 200 : 503;

  // Update in-memory cache
  cachedReadiness = {
    payload: responsePayload,
    statusCode,
    timestampMs: now,
  };

  res.status(statusCode).json(responsePayload);
};
