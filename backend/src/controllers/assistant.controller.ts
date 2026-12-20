/**
 * ShramShield AI - Labour Rights AI Assistant Controller
 * Stage 6: Grounded Multilingual Chat & Conversation Management
 */

import { Response } from 'express';
import type { QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { AuthenticatedRequest } from '../types/auth.types';
import { ragService, WorkerEmploymentContext, ChatMessage } from '../services/rag.service';
import { employmentRepository } from '../repositories/firestore.repository';
import { wageCalculationService } from '../services/wageCalculation.service';
import { firebaseAdminService } from '../services/firebaseAdmin.service';

export class AssistantController {
  /**
   * POST /api/assistant/chat
   * Multi-turn grounded legal Q&A with optional worker employment context
   */
  public async chat(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized: Missing worker authentication token',
        });
        return;
      }

      const {
        message,
        language = 'en',
        conversationId: clientConvId,
        includeEmploymentContext = false,
        employmentId,
      } = req.body;

      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({
          success: false,
          error: 'Message text is required',
        });
        return;
      }

      const conversationId = clientConvId?.trim() || `conv-${Date.now()}`;
      const firestore = firebaseAdminService.getFirestore();
      const convRef = firestore
        .collection('workers')
        .doc(user.uid)
        .collection('conversations')
        .doc(conversationId);

      // Load recent messages for this conversation if available
      let history: ChatMessage[] = [];
      try {
        const messagesSnap = await convRef
          .collection('messages')
          .orderBy('timestamp', 'asc')
          .limit(6)
          .get();

        history = messagesSnap.docs.map((d: QueryDocumentSnapshot) => ({
          role: d.data().role,
          content: d.data().content,
          timestamp: d.data().timestamp,
        }));
      } catch {
        history = [];
      }

      // Load optional worker employment context if consented & provided
      let employmentContext: WorkerEmploymentContext | undefined = undefined;
      if (includeEmploymentContext && employmentId && typeof employmentId === 'string') {
        try {
          const emp = await employmentRepository.getById(user.uid, employmentId.trim());
          if (emp) {
            const calc = await wageCalculationService.calculateWages(user.uid, {
              employmentId: emp.id,
            });

            employmentContext = {
              employerName: emp.employerName,
              occupation: emp.occupation,
              wageType: emp.wageType,
              agreedRateRupees: emp.agreedRatePaise / 100,
              unpaidBalanceRupees: calc.breakdown.outstandingBalanceRupees,
              overtimeHours: calc.attendanceSummary.totalOvertimeHours,
              unlawfulDeductionsRupees: calc.breakdown.deductionsRupees,
            };
          }
        } catch (err) {
          console.warn('Could not load employment context for chat:', err);
        }
      }

      // Generate grounded answer via RAG
      const answer = await ragService.generateAnswer(message.trim(), {
        language: ['en', 'hi', 'mr'].includes(language) ? language : 'en',
        conversationHistory: history,
        employmentContext,
        conversationId,
      });

      // Persist turn to Firestore conversation (do not pass undefined fields or swallow failures)
      const userTimestamp = new Date().toISOString();
      const assistantTimestamp = new Date(Date.now() + 1).toISOString();

      const convDocSnap = await convRef.get();
      const convUpdate: Record<string, string> = {
        id: conversationId,
        lastMessage: message.trim().substring(0, 100),
        updatedAt: assistantTimestamp,
      };
      if (!convDocSnap.exists || !convDocSnap.data()?.createdAt) {
        convUpdate.createdAt = userTimestamp;
      }

      const batch = firestore.batch();
      batch.set(convRef, convUpdate, { merge: true });

      const userMsgRef = convRef.collection('messages').doc();
      batch.set(userMsgRef, {
        role: 'user',
        content: message.trim(),
        timestamp: userTimestamp,
      });

      const assistantMsgRef = convRef.collection('messages').doc();
      batch.set(assistantMsgRef, {
        role: 'assistant',
        content: answer.reply,
        citations: answer.citations,
        sourcesUsed: answer.sourcesUsed,
        retrievalMode: answer.retrievalMode || 'hybrid_semantic',
        timestamp: assistantTimestamp,
      });

      await batch.commit();

      res.status(200).json({
        success: true,
        data: answer,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Chat request failed';
      res.status(500).json({
        success: false,
        error: message,
      });
    }
  }

  /**
   * GET /api/assistant/conversations
   * List conversations for the authenticated worker
   */
  public async listConversations(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const firestore = firebaseAdminService.getFirestore();
      const snap = await firestore
        .collection('workers')
        .doc(user.uid)
        .collection('conversations')
        .orderBy('updatedAt', 'desc')
        .limit(20)
        .get();

      const conversations = snap.docs.map((doc: QueryDocumentSnapshot) => ({
        id: doc.id,
        ...doc.data(),
      }));

      res.status(200).json({
        success: true,
        data: conversations,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to list conversations';
      res.status(500).json({ success: false, error: message });
    }
  }

  /**
   * GET /api/assistant/conversations/:id/messages
   * Get all messages in a conversation
   */
  public async getMessages(req: AuthenticatedRequest, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user || !user.uid) {
        res.status(401).json({ success: false, error: 'Unauthorized' });
        return;
      }

      const rawId = req.params.id;
      const conversationId = Array.isArray(rawId) ? rawId[0] : rawId;
      if (!conversationId) {
        res.status(400).json({ success: false, error: 'conversationId is required' });
        return;
      }

      const firestore = firebaseAdminService.getFirestore();
      const snap = await firestore
        .collection('workers')
        .doc(user.uid)
        .collection('conversations')
        .doc(conversationId)
        .collection('messages')
        .orderBy('timestamp', 'asc')
        .limit(50)
        .get();

      const messages = snap.docs.map((doc: QueryDocumentSnapshot) => ({
        id: doc.id,
        ...doc.data(),
      }));

      res.status(200).json({
        success: true,
        data: messages,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to load messages';
      res.status(500).json({ success: false, error: message });
    }
  }
}

export const assistantController = new AssistantController();
