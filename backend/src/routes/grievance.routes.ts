/**
 * ShramShield AI - Grievance Routes
 * Stage 7: AI Grievance Assistance & PDF Generation
 */

import { Router } from 'express';
import { grievanceController } from '../controllers/grievance.controller';
import { requireAuth } from '../middlewares/auth.middleware';

const router = Router();

// All grievance endpoints require worker authentication
router.use(requireAuth);

router.post('/generate-draft', (req, res) => grievanceController.generateDraft(req, res));
router.post('/', (req, res) => grievanceController.create(req, res));
router.get('/', (req, res) => grievanceController.list(req, res));
router.get('/:id', (req, res) => grievanceController.getById(req, res));
router.put('/:id', (req, res) => grievanceController.update(req, res));
router.delete('/:id', (req, res) => grievanceController.delete(req, res));
router.get('/:id/pdf', (req, res) => grievanceController.downloadPdf(req, res));

export default router;
