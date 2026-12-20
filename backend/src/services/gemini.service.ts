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

export interface GenerateContentRetryParams {
  contents: any;
  config?: Record<string, any>;
  model?: string;
  timeoutMs?: number;
  maxRetries?: number;
}

function isTransientGeminiError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error || '');
  return /\b(503|429|500|504)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|temporarily|timed out|ECONNRESET|ETIMEDOUT|fetch failed/i.test(
    msg
  );
}

function toFriendlyGeminiError(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error || '');
  if (/\b503\b|UNAVAILABLE|overloaded/i.test(msg)) {
    return 'Gemini AI is temporarily busy (503). Your input has been preserved — please retry in a few seconds.';
  }
  if (/\b429\b|RESOURCE_EXHAUSTED|quota/i.test(msg)) {
    return 'Gemini AI rate limit reached temporarily. Your input has been preserved — please wait a moment and try again.';
  }
  if (/timed out/i.test(msg)) {
    return 'Gemini AI took longer than expected to respond. Your input has been preserved — please retry.';
  }
  return msg || 'Gemini AI request failed. Please try again.';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class GeminiService {
  private client: GoogleGenAI | null = null;
  private defaultModel: string;
  private fallbackModel: string;
  private embeddingModel: string;
  private defaultTimeoutMs: number;

  constructor() {
    this.defaultModel = config.gemini.model || 'gemini-3.5-flash-lite';
    this.fallbackModel = config.gemini.fallbackModel || 'gemini-3.5-flash';
    this.embeddingModel = config.gemini.embeddingModel || 'gemini-embedding-001';
    this.defaultTimeoutMs = config.gemini.timeoutMs || 20000;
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

  public isConfigured(): boolean {
    return Boolean(config.gemini.apiKey && config.gemini.apiKey.trim().length > 0);
  }

  public getModelName(): string {
    return this.defaultModel;
  }

  public getFallbackModelName(): string {
    return this.fallbackModel;
  }

  public getEmbeddingModelName(): string {
    return this.embeddingModel;
  }

  /**
   * Execute a Gemini generateContent call with bounded exponential-backoff retries on transient
   * 503/429/timeout failures, and automatic fallback to the live-verified fallback model if needed.
   */
  public async generateContentWithRetry(params: GenerateContentRetryParams) {
    const ai = this.getClient();
    const primaryModel = params.model || this.defaultModel;
    const timeoutMs = params.timeoutMs || this.defaultTimeoutMs;
    const maxRetries = params.maxRetries ?? 2; // up to 3 attempts on primary (initial + 2 backoff retries)

    const modelsToTry =
      this.fallbackModel && this.fallbackModel !== primaryModel
        ? [primaryModel, this.fallbackModel]
        : [primaryModel];

    let lastError: unknown = null;

    for (let mIdx = 0; mIdx < modelsToTry.length; mIdx++) {
      const activeModel = modelsToTry[mIdx];
      const attempts = mIdx === 0 ? maxRetries + 1 : 2; // bounded retries on primary, at most 2 tries on verified fallback

      for (let attempt = 0; attempt < attempts; attempt++) {
        if (attempt > 0) {
          const baseDelay = 500 * Math.pow(2, attempt - 1); // 500ms, 1000ms
          const jitter = Math.floor(Math.random() * 200);
          await sleep(baseDelay + jitter);
        }

        const generatePromise = ai.models.generateContent({
          model: activeModel,
          contents: params.contents,
          config: params.config,
        });

        let timer: NodeJS.Timeout | undefined;
        const timeoutPromise = new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new Error(`Gemini API request timed out after ${timeoutMs}ms`));
          }, timeoutMs);
        });

        try {
          const response = await Promise.race([generatePromise, timeoutPromise]);
          return response;
        } catch (err) {
          lastError = err;
          const transient = isTransientGeminiError(err);
          if (!transient) {
            throw new Error(toFriendlyGeminiError(err));
          }
          // Transient error: continue retry loop or move to verified fallback model
          if (attempt === attempts - 1 && mIdx < modelsToTry.length - 1) {
            console.warn(
              `[GeminiService] Primary model '${activeModel}' temporarily unavailable after ${attempts} attempts; falling back to verified model '${modelsToTry[mIdx + 1]}'.`
            );
          }
        } finally {
          if (timer) clearTimeout(timer);
        }
      }
    }

    throw new Error(toFriendlyGeminiError(lastError));
  }

  /**
   * Execute a prompt generation with bounded retries, fallback, and friendly error reporting.
   */
  public async generateText(
    prompt: string,
    options?: GenerateTextOptions
  ): Promise<string> {
    const response = await this.generateContentWithRetry({
      model: options?.model || this.defaultModel,
      contents: prompt,
      config: {
        temperature: options?.temperature,
        maxOutputTokens: options?.maxOutputTokens,
      },
      timeoutMs: options?.timeoutMs || this.defaultTimeoutMs,
    });

    return (response.text || '').trim();
  }

  /**
   * Generate text embedding using configured Gemini embedding model (with bounded transient retry).
   */
  public async embedText(text: string): Promise<number[]> {
    const ai = this.getClient();
    let lastError: unknown = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt > 0) {
        await sleep(400 * Math.pow(2, attempt - 1));
      }
      try {
        const response = await ai.models.embedContent({
          model: this.embeddingModel,
          contents: text,
        });
        const values = response.embeddings?.[0]?.values || [];
        if (values.length === 0) {
          throw new Error(`Gemini embedding model '${this.embeddingModel}' returned an empty embedding vector.`);
        }
        return values;
      } catch (err) {
        lastError = err;
        if (!isTransientGeminiError(err)) {
          throw err;
        }
      }
    }

    throw lastError instanceof Error ? lastError : new Error(String(lastError));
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
