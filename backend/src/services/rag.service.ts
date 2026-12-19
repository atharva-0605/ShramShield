/**
 * ShramShield AI - Labour Rights RAG & Semantic Retrieval Service
 * Stage 6: Grounded Legal Information Assistant
 */

import { geminiService } from './gemini.service';
import {
  LABOUR_LAWS_KNOWLEDGE_BASE,
  LabourLawArticle,
} from '../data/labourLawsKnowledgeBase';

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
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: string;
}

export interface WorkerEmploymentContext {
  employerName?: string;
  occupation?: string;
  wageType?: string;
  agreedRateRupees?: number;
  unpaidBalanceRupees?: number;
  overtimeHours?: number;
  unlawfulDeductionsRupees?: number;
}

// In-memory embedding cache for the compact knowledge base
const documentEmbeddingsCache = new Map<string, number[]>();

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a || !b || a.length === 0 || b.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function calculateKeywordScore(query: string, doc: LabourLawArticle): number {
  const qTerms = query.toLowerCase().split(/\W+/).filter((t) => t.length > 2);
  if (qTerms.length === 0) return 0;

  const docText = `${doc.title} ${doc.summary} ${doc.actName} ${doc.section} ${doc.keywords.join(' ')}`.toLowerCase();

  let matches = 0;
  for (const term of qTerms) {
    if (docText.includes(term)) {
      matches += 1;
    }
  }
  return matches / qTerms.length;
}

export class RagService {
  /**
   * Warm up document embeddings in memory for fast retrieval
   */
  public async initializeEmbeddings(): Promise<void> {
    if (!geminiService.isConfigured()) return;

    for (const doc of LABOUR_LAWS_KNOWLEDGE_BASE) {
      if (!documentEmbeddingsCache.has(doc.id)) {
        try {
          const textToEmbed = `${doc.actName} ${doc.section}: ${doc.title}. ${doc.summary} ${doc.keyWorkerRights.join(' ')}`;
          const vec = await geminiService.embedText(textToEmbed);
          if (vec && vec.length > 0) {
            documentEmbeddingsCache.set(doc.id, vec);
          }
        } catch {
          // Non-fatal, keyword search will serve as robust fallback
        }
      }
    }
  }

  /**
   * Retrieve most relevant legal articles using hybrid semantic + keyword scoring
   */
  public async retrieveRelevantArticles(
    query: string,
    topK = 3
  ): Promise<LabourLawArticle[]> {
    let queryEmbedding: number[] | null = null;

    if (geminiService.isConfigured()) {
      try {
        queryEmbedding = await geminiService.embedText(query);
      } catch {
        queryEmbedding = null;
      }
    }

    const scoredDocs = LABOUR_LAWS_KNOWLEDGE_BASE.map((doc) => {
      const kwScore = calculateKeywordScore(query, doc);
      let semanticScore = 0;

      if (queryEmbedding && documentEmbeddingsCache.has(doc.id)) {
        const docVec = documentEmbeddingsCache.get(doc.id)!;
        semanticScore = cosineSimilarity(queryEmbedding, docVec);
      }

      // Hybrid combination
      const combinedScore = queryEmbedding ? semanticScore * 0.7 + kwScore * 0.3 : kwScore;

      return {
        doc,
        score: combinedScore,
      };
    });

    scoredDocs.sort((a, b) => b.score - a.score);

    // Filter to top results with minimal relevance threshold
    const topResults = scoredDocs.slice(0, topK).map((s) => s.doc);
    return topResults.length > 0 ? topResults : LABOUR_LAWS_KNOWLEDGE_BASE.slice(0, topK);
  }

  /**
   * Grounded RAG Generation with citations and language support
   */
  public async generateAnswer(
    query: string,
    options: {
      language?: 'en' | 'hi' | 'mr';
      conversationHistory?: ChatMessage[];
      employmentContext?: WorkerEmploymentContext;
      conversationId?: string;
    }
  ): Promise<AssistantChatResponse> {
    const lang = options.language || 'en';
    const conversationId = options.conversationId || `conv-${Date.now()}`;

    // 1. Semantic retrieval of relevant statutory provisions
    const relevantArticles = await this.retrieveRelevantArticles(query, 3);

    const citations: ChatCitation[] = relevantArticles.map((a) => ({
      actName: a.actName,
      section: a.section,
      title: a.title,
      officialUrl: a.officialUrl,
    }));

    const sourcesUsed = relevantArticles.map((a) => a.id);

    // 2. Format legal context cleanly
    const legalContextBlock = relevantArticles
      .map(
        (a, i) =>
          `[Source ${i + 1}]
Act: ${a.actName}
Section: ${a.section}
Title: ${a.title}
Key Provisions: ${a.summary}
Worker Rights: ${a.keyWorkerRights.join('; ')}
Official Gazette Link: ${a.officialUrl}`
      )
      .join('\n\n');

    // 3. Format optional employment records context if provided
    let workerContextBlock = 'None provided.';
    if (options.employmentContext) {
      const ec = options.employmentContext;
      workerContextBlock = `Employer: ${ec.employerName || 'Unspecified'}
Occupation: ${ec.occupation || 'Informal Worker'}
Wage Type: ${ec.wageType || 'Daily'}
Agreed Rate: ₹${ec.agreedRateRupees ?? 'Not specified'}
Outstanding Wage Shortfall: ₹${ec.unpaidBalanceRupees ?? 0}
Recorded Overtime Hours: ${ec.overtimeHours ?? 0} hrs
Recorded Deductions: ₹${ec.unlawfulDeductionsRupees ?? 0}`;
    }

    // 4. Multi-turn dialogue history formatting
    const historyBlock = (options.conversationHistory || [])
      .slice(-4)
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join('\n');

    const languageInstruction =
      lang === 'hi'
        ? 'Answer strictly in Hindi using Devanagari script (हिंदी भाषा में उत्तर दें). Ensure numbers and legal act names remain easily recognizable.'
        : lang === 'mr'
        ? 'Answer strictly in Marathi using Devanagari script (मराठी भाषेत उत्तर द्या). Ensure numbers and legal act names remain easily recognizable.'
        : 'Answer clearly in English.';

    const systemPrompt = `You are ShramShield AI, an empathetic, legally-grounded assistant helping informal, daily-wage, and migrant workers in India understand their statutory rights.

TARGET LANGUAGE: ${languageInstruction}

VERIFIED LEGAL STATUTES AVAILABLE TO YOU:
${legalContextBlock}

WORKER'S CURRENT EMPLOYMENT CONTEXT (CONFIDENTIAL):
${workerContextBlock}

RECENT CONVERSATION HISTORY:
${historyBlock || 'None'}

WORKER'S QUESTION:
"${query}"

CRITICAL INSTRUCTIONS:
1. Answer using ONLY the legal provisions provided above. NEVER fabricate acts, sections, or rates.
2. If the worker's question asks about wages, overtime, deductions, contractors, or complaints, explicitly cite the relevant Act name and Section (e.g. Code on Wages, 2019, Section 14).
3. If worker employment context is provided, explain how these rights apply to their situation (for example, if they have an outstanding shortfall or unpaid overtime), but DO NOT invent or recalculate figures.
4. If reliable legal information is unavailable in the retrieved context, acknowledge: "I do not have verified statutory information on this specific question under Indian labour codes."
5. Always end your response with this standard disclaimer:
   - In English: "*Disclaimer: This information is for legal awareness under Indian labour laws, not formal legal advice. For official legal representation, contact your District Legal Services Authority (DLSA) or Labour Commissioner.*"
   - In Hindi: "*अस्वीकरण: यह जानकारी भारतीय श्रम कानूनों के तहत कानूनी जागरूकता के लिए है, औपचारिक कानूनी सलाह नहीं। आधिकारिक सहायता के लिए अपने जिला विधिक सेवा प्राधिकरण (DLSA) या श्रम आयुक्त से संपर्क करें।*"
   - In Marathi: "*अस्वीकरण: ही माहिती भारतीय कामगार कायद्यांनुसार कायदेशीर जागरूकतेसाठी आहे, औपचारिक कायदेशीर सल्ला नाही. अधिकृत मदतीसाठी आपल्या जिल्हा विधी सेवा प्राधिकरण (DLSA) किंवा कामगार आयुक्तांशी संपर्क साधा.*"

Provide a warm, reassuring, and practical response.`;

    try {
      const reply = await geminiService.generateText(systemPrompt, {
        temperature: 0.3,
        maxOutputTokens: 1024,
        timeoutMs: 12000,
      });

      return {
        conversationId,
        reply,
        citations,
        sourcesUsed,
      };
    } catch {
      // Deterministic fallback response if Gemini is unavailable
      const fallbackReply = this.generateFallbackReply(relevantArticles[0], lang);
      return {
        conversationId,
        reply: fallbackReply,
        citations,
        sourcesUsed,
      };
    }
  }

  private generateFallbackReply(article: LabourLawArticle, lang: 'en' | 'hi' | 'mr'): string {
    if (lang === 'hi') {
      return `नमस्ते। भारतीय श्रम कानूनों के अनुसार:

**${article.actName} (${article.section}): ${article.title}**
${article.summary}

**मुख्य अधिकार:**
${article.keyWorkerRights.map((r) => `• ${r}`).join('\n')}

अधिकृत स्रोत: ${article.officialUrl}

*अस्वीकरण: यह जानकारी भारतीय श्रम कानूनों के तहत कानूनी जागरूकता के लिए है, औपचारिक कानूनी सलाह नहीं। आधिकारिक सहायता के लिए अपने जिला विधिक सेवा प्राधिकरण (DLSA) या श्रम आयुक्त से संपर्क करें।*`;
    }

    if (lang === 'mr') {
      return `नमस्कार. भारतीय कामगार कायद्यांनुसार:

**${article.actName} (${article.section}): ${article.title}**
${article.summary}

**मुख्य अधिकार:**
${article.keyWorkerRights.map((r) => `• ${r}`).join('\n')}

अधिकृत स्रोत: ${article.officialUrl}

*अस्वीकरण: ही माहिती भारतीय कामगार कायद्यांनुसार कायदेशीर जागरूकतेसाठी आहे, औपचारिक कायदेशीर सल्ला नाही। अधिकृत मदतीसाठी आपल्या जिल्हा विधी सेवा प्राधिकरण (DLSA) किंवा कामगार आयुक्तांशी संपर्क साधा.*`;
    }

    return `Under Indian Labour Law:

**${article.actName} (${article.section}): ${article.title}**
${article.summary}

**Key Worker Rights:**
${article.keyWorkerRights.map((r) => `• ${r}`).join('\n')}

Official Source: ${article.officialUrl}

*Disclaimer: This information is for legal awareness under Indian labour laws, not formal legal advice. For official legal representation, contact your District Legal Services Authority (DLSA) or Labour Commissioner.*`;
  }
}

export const ragService = new RagService();
