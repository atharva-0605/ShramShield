/**
 * ShramShield AI - Wage Calculation Routes
 * Phase 5.1: Deterministic Wage Calculation Engine
 */

import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import { wageController } from '../controllers/wage.controller';

const router = Router();

// All wage calculation routes require verified Firebase ID token authentication
router.use(requireAuth);

// Calculate deterministic wages (supports both POST with body and GET with query params)
router.post('/calculate', (req, res) => wageController.calculateWages(req, res));
router.get('/calculate', (req, res) => wageController.calculateWages(req, res));

// Discrepancy detection & management
router.post('/discrepancies/detect', (req, res) => wageController.detectDiscrepancies(req, res));
router.get('/discrepancies', (req, res) => wageController.listDiscrepancies(req, res));
router.patch('/discrepancies/:id/resolve', (req, res) => wageController.resolveDiscrepancy(req, res));

export default router;
