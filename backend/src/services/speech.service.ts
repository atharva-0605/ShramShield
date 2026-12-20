import { geminiService } from './gemini.service';

export interface TranscriptionRequest {
  audioBase64: string;
  mimeType: string;
  durationSeconds?: number;
  languageHint?: 'auto' | 'en' | 'hi' | 'mr';
  userConsent: boolean;
}

export interface TranscriptionResponse {
  transcript: string;
  detectedLanguage: 'en' | 'hi' | 'mr' | 'mixed' | 'none';
  confidence: 'high' | 'medium' | 'low';
  wordCount: number;
  summary?: string;
  durationSeconds?: number;
  processedAt: string;
}

export interface TextProcessingResponse {
  text: string;
  detectedLanguage: 'en' | 'hi' | 'mr' | 'mixed';
  wordCount: number;
  processedAt: string;
}

const SUPPORTED_MIME_TYPES = [
  'audio/webm',
  'audio/wav',
  'audio/x-wav',
  'audio/mp3',
  'audio/mpeg',
  'audio/ogg',
  'audio/m4a',
  'audio/x-m4a',
  'audio/mp4',
  'audio/aac',
];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_DURATION_SECONDS = 180; // 3 minutes

export class SpeechService {
  /**
   * Normalize incoming audio MIME type for Gemini API ingestion.
   * e.g., 'audio/webm;codecs=opus' -> 'audio/webm'
   */
  public normalizeMimeType(rawMime: string): string {
    const base = rawMime.split(';')[0].trim().toLowerCase();
    if (base === 'audio/x-wav') return 'audio/wav';
    if (base === 'audio/mpeg') return 'audio/mp3';
    if (base === 'audio/x-m4a') return 'audio/m4a';
    return base;
  }

  /**
   * Validate audio payload constraints.
   */
  public validateAudioPayload(payload: TranscriptionRequest): { valid: boolean; error?: string } {
    if (!payload.userConsent) {
      return {
        valid: false,
        error: 'Explicit worker consent is required prior to processing audio.',
      };
    }

    if (!payload.audioBase64 || typeof payload.audioBase64 !== 'string' || payload.audioBase64.trim().length === 0) {
      return {
        valid: false,
        error: 'Audio data is missing or empty.',
      };
    }

    const normalizedMime = this.normalizeMimeType(payload.mimeType || '');
    if (!SUPPORTED_MIME_TYPES.includes(normalizedMime)) {
      return {
        valid: false,
        error: `Unsupported audio MIME type: '${payload.mimeType}'. Supported formats: WebM, WAV, MP3, OGG, M4A, AAC.`,
      };
    }

    // Estimate byte size from base64 string length: (length * 3) / 4
    const approximateBytes = Math.floor((payload.audioBase64.length * 3) / 4);
    if (approximateBytes > MAX_FILE_SIZE_BYTES) {
      return {
        valid: false,
        error: `Audio file size (${(approximateBytes / (1024 * 1024)).toFixed(1)} MB) exceeds maximum allowed size of 10 MB.`,
      };
    }

    if (payload.durationSeconds !== undefined && payload.durationSeconds > MAX_DURATION_SECONDS) {
      return {
        valid: false,
        error: `Recording duration (${payload.durationSeconds}s) exceeds maximum allowed limit of ${MAX_DURATION_SECONDS} seconds.`,
      };
    }

    return { valid: true };
  }

  /**
   * Transcribe multilingual audio using Gemini API.
   * Audio is kept strictly in memory during the call and never written to disk or persistent storage.
   */
  public async transcribeAudio(request: TranscriptionRequest): Promise<TranscriptionResponse> {
    const validation = this.validateAudioPayload(request);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const ai = geminiService.getClient();
    const model = geminiService.getModelName();
    const normalizedMime = this.normalizeMimeType(request.mimeType);

    // Strip data URL prefix if present (e.g., 'data:audio/webm;base64,')
    const cleanBase64 = request.audioBase64.replace(/^data:[^;]+;base64,/, '');

    const languageContext = request.languageHint && request.languageHint !== 'auto'
      ? `Preferred language hint specified by worker: "${request.languageHint}".`
      : 'Auto-detect language: English (en), Hindi (hi), Marathi (mr), or mixed.';

    const systemPrompt = `You are ShramShield AI's multilingual speech-to-text transcription engine for informal, daily-wage, and migrant workers.
The audio recording contains employment logs, attendance details, agreed daily/piece rates, contractor interactions, or working hours.

${languageContext}

Your Instructions:
1. Provide an exact, verbatim transcription of the spoken audio.
2. Accurately preserve worker names, contractor names, supervisor names, job sites, locations, wage figures (rupees, daily rate, piece rate), dates, check-in/out times, and overtime hours.
3. Transcribe in the natural spoken script: Devanagari script for Hindi and Marathi, Latin script for English, or mixed scripts if spoken colloquially (e.g. Hinglish).
4. NEVER invent, extrapolate, or hallucinate missing information. If a detail was not spoken, do not add it.
5. If the audio is silent, unintelligible, or contains only noise, set transcript to "[NO_SPEECH_DETECTED]" and detectedLanguage to "none".
6. Detect the primary language: "en" for English, "hi" for Hindi, "mr" for Marathi, "mixed" for mixed colloquial speech, or "none" for silence.
7. Return strictly a JSON object with this schema:
   {
     "transcript": string,
     "detectedLanguage": "en" | "hi" | "mr" | "mixed" | "none",
     "confidence": "high" | "medium" | "low",
     "wordCount": number,
     "summary": string
   }`;

    try {
      const response = await geminiService.generateContentWithRetry({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                inlineData: {
                  mimeType: normalizedMime,
                  data: cleanBase64,
                },
              },
              {
                text: systemPrompt,
              },
            ],
          },
        ],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1, // Low temperature for high fidelity verbatim transcription
        },
        timeoutMs: 25000,
      });

      const responseText = response.text || '';
      let parsedResult: any;

      try {
        parsedResult = JSON.parse(responseText);
      } catch (parseError) {
        // Fallback in case response had trailing/leading markdown
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsedResult = JSON.parse(jsonMatch[0]);
        } else {
          parsedResult = {
            transcript: responseText.trim(),
            detectedLanguage: 'mixed',
            confidence: 'medium',
            wordCount: responseText.trim().split(/\s+/).length,
          };
        }
      }

      const transcript = (parsedResult.transcript || '').trim();

      // Check for no intelligible speech
      if (!transcript || transcript === '[NO_SPEECH_DETECTED]') {
        return {
          transcript: '',
          detectedLanguage: 'none',
          confidence: 'low',
          wordCount: 0,
          summary: 'No intelligible speech detected in recording',
          durationSeconds: request.durationSeconds,
          processedAt: new Date().toISOString(),
        };
      }

      const wordCount = parsedResult.wordCount || transcript.split(/\s+/).filter(Boolean).length;
      const detectedLanguage = ['en', 'hi', 'mr', 'mixed', 'none'].includes(parsedResult.detectedLanguage)
        ? parsedResult.detectedLanguage
        : 'mixed';

      return {
        transcript,
        detectedLanguage,
        confidence: parsedResult.confidence || 'high',
        wordCount,
        summary: parsedResult.summary,
        durationSeconds: request.durationSeconds,
        processedAt: new Date().toISOString(),
      };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown transcription error';
      throw new Error(`Audio transcription failed: ${message}`);
    }
  }

  /**
   * Process manual text input to detect language, validate word count, and normalize text.
   */
  public async processTextInput(text: string): Promise<TextProcessingResponse> {
    const cleanText = text.trim();
    if (!cleanText) {
      throw new Error('Input text cannot be empty');
    }

    // Heuristic script detection for common Indian languages
    const hasDevanagari = /[\u0900-\u097F]/.test(cleanText);
    const hasLatin = /[a-zA-Z]/.test(cleanText);

    let detectedLanguage: 'en' | 'hi' | 'mr' | 'mixed' = 'en';
    if (hasDevanagari && hasLatin) {
      detectedLanguage = 'mixed';
    } else if (hasDevanagari) {
      // Common Marathi specific markers: 'आहे', 'नाही', 'केले', 'दिला', 'कंत्राटदार'
      const isMarathi = /\b(आहे|नाही|केले|झाले|तास|रुपये|कंत्राटदार|कामावर)\b/.test(cleanText);
      detectedLanguage = isMarathi ? 'mr' : 'hi';
    }

    const wordCount = cleanText.split(/\s+/).filter(Boolean).length;

    return {
      text: cleanText,
      detectedLanguage,
      wordCount,
      processedAt: new Date().toISOString(),
    };
  }
}

export const speechService = new SpeechService();
export default speechService;
