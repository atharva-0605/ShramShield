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
  'audio/flac',
];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const MIN_FILE_SIZE_BYTES = 16; // Minimum 16 bytes for valid audio header
const MAX_DURATION_SECONDS = 180; // 3 minutes

export interface AudioValidationResult {
  valid: boolean;
  error?: string;
  cleanBase64?: string;
  normalizedMime?: string;
}

export class SpeechService {
  /**
   * Extract clean raw Base64 data and optional header MIME type from input.
   * Safely handles both pure Base64 strings and complete data URLs with arbitrary codec/charset parameters:
   * e.g., 'data:audio/webm;codecs=opus;base64,GkXf...' -> 'GkXf...' and 'audio/webm'
   */
  public extractCleanBase64(rawInput: string): { cleanBase64: string; headerMime?: string } {
    let input = rawInput.trim();
    let headerMime: string | undefined;

    if (input.startsWith('data:')) {
      const commaIndex = input.indexOf(',');
      if (commaIndex !== -1) {
        const headerPart = input.substring(5, commaIndex); // e.g. "audio/webm;codecs=opus;base64"
        const mimeSegment = headerPart.split(';')[0].trim().toLowerCase();
        if (mimeSegment) {
          headerMime = mimeSegment;
        }
        input = input.substring(commaIndex + 1);
      }
    }

    // Strip any internal whitespace / line breaks
    let cleanBase64 = input.replace(/\s+/g, '');

    // Normalize URL-safe base64 characters (- to +, _ to /)
    cleanBase64 = cleanBase64.replace(/-/g, '+').replace(/_/g, '/');

    // Add padding if missing
    const remainder = cleanBase64.length % 4;
    if (remainder === 2) {
      cleanBase64 += '==';
    } else if (remainder === 3) {
      cleanBase64 += '=';
    }

    return { cleanBase64, headerMime };
  }

  /**
   * Sniff magic bytes from decoded audio buffer to verify or identify format.
   */
  public detectAudioMagicMimeType(buffer: Buffer): string | null {
    if (!buffer || buffer.length < 4) return null;

    // WebM / Matroska (EBML): 1A 45 DF A3
    if (buffer[0] === 0x1A && buffer[1] === 0x45 && buffer[2] === 0xDF && buffer[3] === 0xA3) {
      return 'audio/webm';
    }

    // WAV / RIFF: 'RIFF' at 0..3 and 'WAVE' at 8..11
    if (
      buffer.length >= 12 &&
      buffer[0] === 0x52 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x46 &&
      buffer[8] === 0x57 && buffer[9] === 0x41 && buffer[10] === 0x56 && buffer[11] === 0x45
    ) {
      return 'audio/wav';
    }

    // Ogg container: 'OggS' (4F 67 67 53)
    if (buffer[0] === 0x4F && buffer[1] === 0x67 && buffer[2] === 0x67 && buffer[3] === 0x53) {
      return 'audio/ogg';
    }

    // MP3 with ID3v2 header: 'ID3' (49 44 33)
    if (buffer[0] === 0x49 && buffer[1] === 0x44 && buffer[2] === 0x33) {
      return 'audio/mp3';
    }

    // MP3 raw frame sync: 11 sync bits set (0xFF 0xEx or 0xFF 0xFx)
    if (buffer[0] === 0xFF && (buffer[1] & 0xE0) === 0xE0) {
      return 'audio/mp3';
    }

    // M4A / MP4: 'ftyp' at offset 4..7
    if (
      buffer.length >= 8 &&
      buffer[4] === 0x66 && buffer[5] === 0x74 && buffer[6] === 0x79 && buffer[7] === 0x70
    ) {
      return 'audio/m4a';
    }

    // FLAC: 'fLaC' (66 4C 61 43)
    if (buffer[0] === 0x66 && buffer[1] === 0x4C && buffer[2] === 0x61 && buffer[3] === 0x43) {
      return 'audio/flac';
    }

    return null;
  }

  /**
   * Normalize incoming audio MIME type for Gemini API ingestion.
   * e.g., 'audio/webm;codecs=opus' -> 'audio/webm'
   */
  public normalizeMimeType(rawMime: string): string {
    const base = rawMime.split(';')[0].trim().toLowerCase();
    if (base === 'audio/x-wav' || base === 'audio/wave' || base === 'audio/vnd.wave') return 'audio/wav';
    if (base === 'audio/mpeg' || base === 'audio/mp3') return 'audio/mp3';
    if (base === 'audio/x-m4a' || base === 'audio/mp4' || base === 'audio/m4a') return 'audio/m4a';
    if (base === 'audio/x-aac' || base === 'audio/aac') return 'audio/aac';
    if (base === 'audio/opus' || base === 'audio/x-opus') return 'audio/ogg';
    if (base === 'audio/x-flac' || base === 'audio/flac') return 'audio/flac';
    return base;
  }

  /**
   * Validate audio payload constraints and prepare clean Base64.
   */
  public validateAudioPayload(payload: TranscriptionRequest): AudioValidationResult {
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

    // Extract raw base64 and potential header MIME
    const { cleanBase64, headerMime } = this.extractCleanBase64(payload.audioBase64);

    if (!cleanBase64 || cleanBase64.length === 0) {
      return {
        valid: false,
        error: 'Audio data payload is empty after parsing.',
      };
    }

    // Validate Base64 character set
    const base64Regex = /^[A-Za-z0-9+/]+={0,2}$/;
    if (!base64Regex.test(cleanBase64) || cleanBase64.length % 4 !== 0) {
      return {
        valid: false,
        error: 'Malformed Base64 audio encoding. Please re-record or verify the audio file.',
      };
    }

    // Decode buffer to verify size and structure
    let buffer: Buffer;
    try {
      buffer = Buffer.from(cleanBase64, 'base64');
    } catch {
      return {
        valid: false,
        error: 'Unable to decode Base64 audio payload into binary buffer.',
      };
    }

    if (buffer.length < MIN_FILE_SIZE_BYTES) {
      return {
        valid: false,
        error: 'Audio recording is too small or contains no data. Please re-record.',
      };
    }

    if (buffer.length > MAX_FILE_SIZE_BYTES) {
      return {
        valid: false,
        error: `Audio file size (${(buffer.length / (1024 * 1024)).toFixed(1)} MB) exceeds maximum allowed size of 10 MB.`,
      };
    }

    if (payload.durationSeconds !== undefined && payload.durationSeconds > MAX_DURATION_SECONDS) {
      return {
        valid: false,
        error: `Recording duration (${payload.durationSeconds}s) exceeds maximum allowed limit of ${MAX_DURATION_SECONDS} seconds.`,
      };
    }

    // Resolve MIME type: check payload declared type, then header MIME, then magic bytes
    let rawMime = payload.mimeType ? payload.mimeType.trim() : '';
    if (!rawMime || rawMime === 'application/octet-stream') {
      rawMime = headerMime || '';
    }

    let normalizedMime = this.normalizeMimeType(rawMime);
    if (!SUPPORTED_MIME_TYPES.includes(normalizedMime)) {
      // Attempt magic byte detection
      const magicMime = this.detectAudioMagicMimeType(buffer);
      if (magicMime && SUPPORTED_MIME_TYPES.includes(magicMime)) {
        normalizedMime = magicMime;
      } else {
        return {
          valid: false,
          error: `Unsupported audio MIME type: '${payload.mimeType || 'unknown'}'. Supported formats: WebM, WAV, MP3, OGG, M4A, AAC, FLAC.`,
        };
      }
    }

    return {
      valid: true,
      cleanBase64,
      normalizedMime,
    };
  }

  /**
   * Transcribe multilingual audio using Gemini API.
   * Audio is kept strictly in memory during the call and never written to disk or persistent storage.
   */
  public async transcribeAudio(request: TranscriptionRequest): Promise<TranscriptionResponse> {
    const validation = this.validateAudioPayload(request);
    if (!validation.valid || !validation.cleanBase64 || !validation.normalizedMime) {
      throw new Error(validation.error || 'Audio validation failed');
    }

    const ai = geminiService.getClient();
    const model = geminiService.getModelName();
    const cleanBase64 = validation.cleanBase64;
    const normalizedMime = validation.normalizedMime;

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
      const rawMessage = error instanceof Error ? error.message : 'Unknown transcription error';
      // Sanitize raw error to ensure no Base64 payload or sensitive request data is exposed
      const sanitized = rawMessage
        .replace(/data:[^,]+,[A-Za-z0-9+/=]+/gi, '[REDACTED_AUDIO_DATA]')
        .replace(/[A-Za-z0-9+/=]{40,}/g, '[REDACTED_PAYLOAD]');

      let clientMessage = sanitized;
      if (sanitized.includes('inline_data.data') || sanitized.includes('TYPE_BYTES')) {
        clientMessage = 'Invalid or unsupported audio format. Please ensure your recording is clear and in a supported audio format.';
      }
      throw new Error(`Audio transcription failed: ${clientMessage}`);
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
