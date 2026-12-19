import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import {
  transcribeAudioController,
  processTextController,
} from '../controllers/speech.controller';
import { extractEmploymentController } from '../controllers/extraction.controller';

const router = Router();

// All speech and extraction routes require authenticated worker token
router.post('/transcribe', requireAuth, transcribeAudioController);
router.post('/process-text', requireAuth, processTextController);
router.post('/extract', requireAuth, extractEmploymentController);

export default router;
