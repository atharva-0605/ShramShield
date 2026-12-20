/**
 * ShramShield AI - Assistant Types
 * Stage 6: Labour Rights RAG & Multilingual AI Assistant
 */

export interface ChatCitation {
  actName: string;
  section: string;
  title: string;
  officialUrl: string;
}

export interface AssistantChatResponse {
  conversationId: string;
  reply: string;
  citations: ChatCitation[];
  sourcesUsed: string[];
  retrievalMode?: 'hybrid_semantic' | 'keyword_fallback';
  embeddingModel?: string;
  retrievalNotice?: string;
}

export interface ChatMessageItem {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: ChatCitation[];
  sourcesUsed?: string[];
  retrievalMode?: 'hybrid_semantic' | 'keyword_fallback';
  embeddingModel?: string;
  retrievalNotice?: string;
  timestamp: string;
}

export interface ConversationSummary {
  id: string;
  lastMessage?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SendMessageParams {
  message: string;
  language?: 'en' | 'hi' | 'mr';
  conversationId?: string;
  includeEmploymentContext?: boolean;
  employmentId?: string;
}
