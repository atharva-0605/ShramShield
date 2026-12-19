import express, { Application, Request, Response } from 'express';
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
import { errorHandler } from './middlewares/errorHandler';

const app: Application = express();

// Middleware
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Routes
app.use('/api', healthRoutes);
app.use('/api', readinessRoutes);
app.use('/api/worker', workerRoutes);
app.use('/api/speech', speechRoutes);
app.use('/api/records', recordsRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api/wages', wageRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/grievances', grievanceRoutes);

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
