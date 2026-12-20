/**
 * ShramShield AI - Isolated Evaluator Demo Routes
 */

import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import { createRateLimiter } from '../middlewares/rateLimit.middleware';
import { demoController } from '../controllers/demo.controller';

const router = Router();

// Strict rate limit for starting new demo sandboxes (max 12 starts per hour per IP)
const demoStartLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  maxRequests: 12,
  keyPrefix: 'demo_start',
  message: 'Too many demo sessions started recently. Please wait a few minutes before starting a new demo.',
});

router.post('/start', demoStartLimiter, (req, res) => demoController.start(req, res));
router.post('/restart', requireAuth, (req, res) => demoController.restart(req, res));
router.post('/exit', requireAuth, (req, res) => demoController.exit(req, res));

export default router;
