import { Response } from 'express';
import type { AuthenticatedRequest } from '../types/auth.types';
import { speechService } from '../services/speech.service';

/**
 * Handle multilingual audio transcription requests.
 * Audio is processed transiently in memory via Gemini API and never stored permanently.
 */
export const transcribeAudioController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const workerUid = req.user?.uid;
    if (!workerUid) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Valid Firebase authentication required for voice transcription.',
      });
      return;
    }

    const { audioBase64, mimeType, durationSeconds, languageHint, userConsent } = req.body;

    if (!userConsent) {
      res.status(400).json({
        error: 'ConsentRequired',
        message: 'Explicit worker consent is required prior to processing voice logs with Gemini AI.',
      });
      return;
    }

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({
        error: 'InvalidInput',
        message: 'Missing or invalid audio data. Expected base64 encoded string.',
      });
      return;
    }

    if (!mimeType || typeof mimeType !== 'string') {
      res.status(400).json({
        error: 'InvalidInput',
        message: 'Missing audio MIME type (e.g., audio/webm, audio/wav, audio/mp3).',
      });
      return;
    }

    const result = await speechService.transcribeAudio({
      audioBase64,
      mimeType,
      durationSeconds: typeof durationSeconds === 'number' ? durationSeconds : undefined,
      languageHint: ['en', 'hi', 'mr', 'auto'].includes(languageHint) ? languageHint : 'auto',
      userConsent: Boolean(userConsent),
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    const rawMessage = error instanceof Error ? error.message : 'Voice transcription failed';
    const message = sanitizeErrorMessage(rawMessage);
    res.status(422).json({
      error: 'TranscriptionError',
      message,
    });
  }
};

/**
 * Sanitize error messages to prevent leaking base64 payloads, data URLs, or raw API details.
 */
function sanitizeErrorMessage(rawMessage: string): string {
  let sanitized = rawMessage
    .replace(/data:[^,]+,[A-Za-z0-9+/=]+/gi, '[REDACTED_AUDIO_DATA]')
    .replace(/[A-Za-z0-9+/=]{40,}/g, '[REDACTED_PAYLOAD]');

  if (sanitized.includes('inline_data.data') || sanitized.includes('TYPE_BYTES')) {
    return 'Invalid or unsupported audio format. Please ensure your recording is clear and in a supported audio format.';
  }

  return sanitized;
}

/**
 * Handle manual text employment log submissions.
 */
export const processTextController = async (
  req: AuthenticatedRequest,
  res: Response
): Promise<void> => {
  try {
    const workerUid = req.user?.uid;
    if (!workerUid) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'Valid Firebase authentication required.',
      });
      return;
    }

    const { text } = req.body;
    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      res.status(400).json({
        error: 'InvalidInput',
        message: 'Text cannot be empty.',
      });
      return;
    }

    const result = await speechService.processTextInput(text);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Text processing failed';
    res.status(400).json({
      error: 'ProcessingError',
      message,
    });
  }
};
