export interface TranscriptionResult {
  transcript: string;
  detectedLanguage: 'en' | 'hi' | 'mr' | 'mixed' | 'none';
  confidence: 'high' | 'medium' | 'low';
  wordCount: number;
  summary?: string;
  durationSeconds?: number;
  processedAt: string;
}

export interface TextProcessingResult {
  text: string;
  detectedLanguage: 'en' | 'hi' | 'mr' | 'mixed';
  wordCount: number;
  processedAt: string;
}

/**
 * Convert a Blob to a clean base64 string without data URL prefix.
 */
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const commaIndex = result.indexOf(',');
      const rawBase64 = commaIndex !== -1 ? result.substring(commaIndex + 1) : result;
      resolve(rawBase64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * Call the authenticated backend speech transcription endpoint.
 */
export const transcribeAudio = async (
  audioBlob: Blob,
  durationSeconds: number,
  languageHint: 'auto' | 'en' | 'hi' | 'mr',
  userConsent: boolean,
  idToken: string
): Promise<TranscriptionResult> => {
  const base64Data = await blobToBase64(audioBlob);
  const rawMime = audioBlob.type || 'audio/webm';
  const mimeType = rawMime.split(';')[0].trim().toLowerCase() || 'audio/webm';

  const response = await fetch('/api/speech/transcribe', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      audioBase64: base64Data,
      mimeType,
      durationSeconds,
      languageHint,
      userConsent,
    }),
  });

  const json = await response.json();

  if (!response.ok) {
    let errorMessage = json.message || json.error || `Transcription failed with status ${response.status}`;
    if (errorMessage.includes('inline_data.data') || errorMessage.includes('TYPE_BYTES')) {
      errorMessage = 'Invalid or unsupported audio format. Please check your microphone or audio file.';
    }
    throw new Error(errorMessage);
  }

  return json.data as TranscriptionResult;
};

/**
 * Process manual text input through the backend endpoint.
 */
export const processTextInput = async (
  text: string,
  idToken: string
): Promise<TextProcessingResult> => {
  const response = await fetch('/api/speech/process-text', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ text }),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(json.message || json.error || `Text processing failed with status ${response.status}`);
  }

  return json.data as TextProcessingResult;
};
