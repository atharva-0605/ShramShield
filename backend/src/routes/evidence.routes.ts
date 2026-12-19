/**
 * ShramShield AI - Evidence Routes
 * Phase 4.1 & 4.2: Multimodal Evidence Upload, Gemini AI Extraction, Confirmation & Vault
 */

import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import { evidenceController } from '../controllers/evidence.controller';

const router = Router();

// All evidence routes require verified Firebase ID token authentication
router.use(requireAuth);

// Multimodal evidence extraction (in-memory AI processing)
router.post('/extract', (req, res) => evidenceController.extractEvidence(req, res));

// Confirm and persist worker-reviewed evidence metadata
router.post('/confirm', (req, res) => evidenceController.confirmEvidence(req, res));

// List and search evidence vault records
router.get('/', (req, res) => evidenceController.listEvidence(req, res));

// Single evidence record CRUD
router.get('/:id', (req, res) => evidenceController.getEvidence(req, res));
router.put('/:id', (req, res) => evidenceController.updateEvidence(req, res));
router.delete('/:id', (req, res) => evidenceController.deleteEvidence(req, res));

export default router;

