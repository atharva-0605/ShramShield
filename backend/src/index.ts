import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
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

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser clients (e.g. server-to-server health probes) when Origin header is absent
      if (!origin) {
        callback(null, true);
        return;
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error('CORS policy: Origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Readiness-Key'],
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

// Root route
app.get('/', (_req: Request, res: Response) => {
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
    },
  });
});

// Error handling middleware
app.use(errorHandler);

// Start server if executed directly
if (process.env.NODE_ENV !== 'test') {
  app.listen(config.port, () => {
    console.log(`[ShramShield Backend] Server running on port ${config.port} (${config.nodeEnv})`);
    console.log(`[ShramShield Backend] Health check: http://localhost:${config.port}/api/health`);
    console.log(`[ShramShield Backend] Service readiness: http://localhost:${config.port}/api/readiness`);
  });
}

export default app;
