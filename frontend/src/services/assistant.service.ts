/**
 * ShramShield AI - Labour Rights Assistant Service (Frontend)
 * Stage 6: Grounded Multilingual Chat & Statutory RAG
 */

import { authService } from './auth.service';
import type {
  SendMessageParams,
  AssistantChatResponse,
  ConversationSummary,
  ChatMessageItem,
} from '../types/assistant.types';

export class AssistantService {
  private async getAuthHeaders(): Promise<Record<string, string>> {
    const token = await authService.getIdToken();
    if (!token) {
      throw new Error('User is not authenticated. Please log in.');
    }
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }

  /**
   * Send a question to the AI Labour Rights Assistant
   */
  public async sendMessage(params: SendMessageParams): Promise<AssistantChatResponse> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/assistant/chat', {
      method: 'POST',
      headers,
      body: JSON.stringify(params),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to send message to legal assistant');
    }

    return data.data;
  }

  /**
   * List past conversations for the authenticated worker
   */
  public async getConversations(): Promise<ConversationSummary[]> {
    const headers = await this.getAuthHeaders();

    const response = await fetch('/api/assistant/conversations', {
      method: 'GET',
      headers,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to load conversations');
    }

    return data.data || [];
  }

  /**
   * Get messages for a specific conversation
   */
  public async getConversationMessages(conversationId: string): Promise<ChatMessageItem[]> {
    const headers = await this.getAuthHeaders();

    const response = await fetch(`/api/assistant/conversations/${encodeURIComponent(conversationId)}/messages`, {
      method: 'GET',
      headers,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to load conversation messages');
    }

    return data.data || [];
  }
}

export const assistantService = new AssistantService();
