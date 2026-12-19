import { GoogleGenAI } from '@google/genai';
import { config } from '../config';

export interface GeminiTestResult {
  success: boolean;
  model: string;
  latencyMs: number;
  message?: string;
  error?: string;
}

export interface GenerateTextOptions {
  model?: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

class GeminiService {
  private client: GoogleGenAI | null = null;
  private defaultModel: string;
  private defaultTimeoutMs: number;

  constructor() {
    this.defaultModel = config.gemini.model || 'gemini-3.5-flash-lite';
    this.defaultTimeoutMs = config.gemini.timeoutMs || 15000;
  }

  /**
   * Lazy-initialize and return the GoogleGenAI client instance.
   */
  public getClient(): GoogleGenAI {
    if (!this.client) {
      const apiKey = config.gemini.apiKey;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY is not configured in backend environment');
      }
      this.client = new GoogleGenAI({ apiKey });
    }
    return this.client;
  }

  /**
   * Check whether the Gemini API key is configured.
   */
  public isConfigured(): boolean {
    return Boolean(config.gemini.apiKey && config.gemini.apiKey.trim().length > 0);
  }

  /**
   * Get the active model name.
   */
  public getModelName(): string {
    return this.defaultModel;
  }

  /**
   * Execute a prompt generation with timeout and error handling.
   */
  public async generateText(
    prompt: string,
    options?: GenerateTextOptions
  ): Promise<string> {
    const ai = this.getClient();
    const model = options?.model || this.defaultModel;
    const timeoutMs = options?.timeoutMs || this.defaultTimeoutMs;

    const generatePromise = ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: options?.temperature,
        maxOutputTokens: options?.maxOutputTokens,
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Gemini API request timed out after ${timeoutMs}ms`));
      }, timeoutMs);
      generatePromise.finally(() => clearTimeout(timer));
    });

    try {
      const response = await Promise.race([generatePromise, timeoutPromise]);
      const text = response.text || '';
      return text.trim();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown Gemini API error';
      throw new Error(`Gemini generation failed: ${message}`);
    }
  }

  /**
   * Generate text embedding using Gemini embedding model.
   */
  public async embedText(text: string): Promise<number[]> {
    const ai = this.getClient();
    const response = await ai.models.embedContent({
      model: 'text-embedding-004',
      contents: text,
    });
    return response.embeddings?.[0]?.values || [];
  }

  /**
   * Minimal connectivity test verifying real API response without exposing secrets.
   */
  public async testConnectivity(): Promise<GeminiTestResult> {
    const startTime = Date.now();
    const model = this.defaultModel;

    if (!this.isConfigured()) {
      return {
        success: false,
        model,
        latencyMs: 0,
        error: 'GEMINI_API_KEY is missing in backend environment',
      };
    }

    try {
      const reply = await this.generateText('Ping! Respond with: PONG', {
        model,
        maxOutputTokens: 10,
        timeoutMs: this.defaultTimeoutMs,
      });

      const latencyMs = Date.now() - startTime;
      return {
        success: true,
        model,
        latencyMs,
        message: reply.substring(0, 50),
      };
    } catch (error: unknown) {
      const latencyMs = Date.now() - startTime;
      const message = error instanceof Error ? error.message : 'Connection test failed';
      return {
        success: false,
        model,
        latencyMs,
        error: message,
      };
    }
  }
}

export const geminiService = new GeminiService();
export default geminiService;
