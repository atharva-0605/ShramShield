/**
 * ShramShield AI - Labour Rights AI Assistant Routes
 * Stage 6: Grounded Multilingual Assistant
 */

import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.middleware';
import { assistantController } from '../controllers/assistant.controller';

const router = Router();

// All assistant routes require verified Firebase token authentication
router.use(requireAuth);

router.post('/chat', (req, res) => assistantController.chat(req, res));
router.get('/conversations', (req, res) => assistantController.listConversations(req, res));
router.get('/conversations/:id/messages', (req, res) => assistantController.getMessages(req, res));

export default router;
