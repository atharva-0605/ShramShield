import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { config } from './config';
import healthRoutes from './routes/health.routes';
import readinessRoutes from './routes/readiness.routes';
import workerRoutes from './routes/worker.routes';
import speechRoutes from './routes/speech.routes';
import recordsRoutes from './routes/records.routes';
import evidenceRoutes from './routes/evidence.routes';
import wageRoutes from './routes/wage.routes';
import assistantRoutes from './routes/assistant.routes';
import grievanceRoutes from './routes/grievance.routes';
import demoRoutes from './routes/demo.routes';
import { errorHandler } from './middlewares/errorHandler';
import { createRateLimiter } from './middlewares/rateLimit.middleware';

const app: Application = express();

// Hide Express fingerprint header
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Basic production security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Production-ready CORS allowlist (supports comma-separated CORS_ORIGIN values)
const allowedOrigins = config.corsOrigin
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Restricted production CORS: same-origin requests and explicitly configured trusted origins only
// (Wildcard trust of all .run.app and .web.app/.firebaseapp.com domains removed)
app.use(
  cors((req: Request, callback) => {
    const origin = req.headers.origin;

    // Allow non-browser clients and requests without Origin header (e.g. health probes, same-origin GET)
    if (!origin) {
      callback(null, {
        origin: true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Readiness-Key'],
      });
      return;
    }

    // Check explicitly configured trusted origins
    if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, {
        origin: true,
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Readiness-Key'],
      });
      return;
    }

    // Check exact same-origin requests where origin host matches request host
    try {
      const originHost = new URL(origin).host;
      const requestHost = req.headers.host;
      if (requestHost && originHost === requestHost) {
        callback(null, {
          origin: true,
          credentials: true,
          methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization', 'X-Readiness-Key'],
        });
        return;
      }

      // In local development only, permit localhost origins
      if (config.nodeEnv !== 'production') {
        if (originHost.includes('localhost') || originHost.includes('127.0.0.1')) {
          callback(null, {
            origin: true,
            credentials: true,
            methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
            allowedHeaders: ['Content-Type', 'Authorization', 'X-Readiness-Key'],
          });
          return;
        }
      }
    } catch {
      // Malformed Origin header
    }

    // Reject all other origins
    callback(new Error('CORS policy: Origin not allowed'));
  })
);

// Rate limiting: general API + stricter AI/upload route limiter
const generalApiLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 120,
  keyPrefix: 'api',
});
const aiEndpointLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
  keyPrefix: 'ai',
  message: 'AI processing rate limit exceeded. Please wait a moment before trying again.',
});

// Scoped payload limits: 15MB strictly for multimodal audio/evidence uploads; 1MB for standard JSON APIs
const uploadJsonParser = express.json({ limit: '15mb' });
const standardJsonParser = express.json({ limit: '1mb' });

app.use('/api', generalApiLimiter);
app.use('/api/speech', aiEndpointLimiter, uploadJsonParser, speechRoutes);
app.use('/api/evidence', aiEndpointLimiter, uploadJsonParser, evidenceRoutes);

app.use(standardJsonParser);
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Standard API routes
app.use('/api', healthRoutes);
app.use('/api', readinessRoutes);
app.use('/api/worker', workerRoutes);
app.use('/api/records', recordsRoutes);
app.use('/api/wages', wageRoutes);
app.use('/api/assistant', aiEndpointLimiter, assistantRoutes);
app.use('/api/grievances', aiEndpointLimiter, grievanceRoutes);
app.use('/api/demo', demoRoutes);

// Structured 404 JSON handler for unknown API routes
app.all('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'NotFound',
    message: 'API endpoint not found',
  });
});

// API information endpoint
const apiWelcomeHandler = (_req: Request, res: Response) => {
  res.json({
    message: 'Welcome to ShramShield AI API',
    description: 'AI-powered wage protection platform for informal and migrant workers',
    endpoints: {
      health: '/api/health',
      readiness: '/api/readiness',
      workerProfile: '/api/worker/profile',
      speechTranscription: '/api/speech/transcribe',
      speechProcessText: '/api/speech/process-text',
      recordsConfirm: '/api/records/confirm',
      recordsSummary: '/api/records/summary',
      evidenceExtract: '/api/evidence/extract',
      wageCalculate: '/api/wages/calculate',
      assistantChat: '/api/assistant/chat',
      grievances: '/api/grievances',
      demo: '/api/demo',
    },
  });
};

app.get('/api', apiWelcomeHandler);

// Resolve frontend static asset directory (container production or monorepo build)
function resolveFrontendDist(): string | null {
  const candidates = [
    config.staticPath,
    path.resolve(__dirname, '../public'),
    path.resolve(process.cwd(), 'public'),
    path.resolve(__dirname, '../../frontend/dist'),
    path.resolve(process.cwd(), 'frontend/dist'),
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, 'index.html'))) {
      return candidate;
    }
  }
  return null;
}

const frontendDistPath = resolveFrontendDist();

if (frontendDistPath) {
  // Serve production React static assets
  app.use(express.static(frontendDistPath));

  // SPA fallback for hash routing: Serve index.html for non-API GET requests
  app.get('*', (req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  // Fallback when frontend build is not available
  app.get('/', apiWelcomeHandler);
}

// Error handling middleware
app.use(errorHandler);

// Start server if executed directly
if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, config.host, () => {
    console.log(`[ShramShield Backend] Server running on ${config.host}:${config.port} (${config.nodeEnv})`);
    if (frontendDistPath) {
      console.log(`[ShramShield Backend] Serving frontend static assets from: ${frontendDistPath}`);
    }
    console.log(`[ShramShield Backend] Health check: http://${config.host}:${config.port}/api/health`);
    console.log(`[ShramShield Backend] Service readiness: http://${config.host}:${config.port}/api/readiness`);
  });
}

export default app;
