/**
 * ShramShield AI - Evidence Routes
 * Phase 4.1: Multimodal Evidence Upload & Gemini AI Extraction
 */

import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import { evidenceController } from '../controllers/evidence.controller';

const router = Router();

// All evidence routes require verified Firebase ID token authentication
router.use(requireAuth);

// Multimodal evidence extraction
router.post('/extract', (req, res) => evidenceController.extractEvidence(req, res));

export default router;
