import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import {
  transcribeAudioController,
  processTextController,
} from '../controllers/speech.controller';

const router = Router();

// All speech routes require authenticated worker token
router.post('/transcribe', requireAuth, transcribeAudioController);
router.post('/process-text', requireAuth, processTextController);

export default router;
