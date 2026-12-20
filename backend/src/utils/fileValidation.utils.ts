/**
 * ShramShield AI - File Validation & Cryptographic Fingerprint Utility
 * Phase 4.1: Multimodal Evidence Upload & Gemini AI Extraction
 */

import crypto from 'crypto';

export interface FileValidationResult {
  valid: boolean;
  detectedMime?: 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf';
  fileSizeBytes: number;
  sha256Hash: string;
  cleanBase64: string;
  error?: string;
}

const SUPPORTED_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export const MAX_EVIDENCE_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB
export const MIN_EVIDENCE_FILE_SIZE_BYTES = 64; // Minimum plausible document size

/**
 * Inspect magic bytes of the file buffer to accurately verify document type.
 */
export function detectMagicMimeType(
  buffer: Buffer
): 'image/jpeg' | 'image/png' | 'image/webp' | 'application/pdf' | null {
  if (buffer.length < 4) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF ... WEBP
  if (
    buffer.length >= 12 &&
    buffer.slice(0, 4).toString('ascii') === 'RIFF' &&
    buffer.slice(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  // PDF: %PDF-
  if (buffer.length >= 5 && buffer.slice(0, 5).toString('ascii') === '%PDF-') {
    return 'application/pdf';
  }

  return null;
}

/**
 * Validate and compute SHA-256 fingerprint for in-memory evidence files.
 */
export function validateAndFingerprintFile(
  rawBase64: string,
  declaredMimeType?: string,
  maxSizeBytes: number = MAX_EVIDENCE_FILE_SIZE_BYTES
): FileValidationResult {
  if (!rawBase64 || typeof rawBase64 !== 'string' || rawBase64.trim().length === 0) {
    return {
      valid: false,
      fileSizeBytes: 0,
      sha256Hash: '',
      cleanBase64: '',
      error: 'Missing or empty file payload. Base64 encoded document required.',
    };
  }

  // Strip data URL prefix if provided (e.g. data:image/jpeg;base64,... or data:image/png;charset=utf-8;base64,...)
  let cleanBase64 = rawBase64.trim();
  if (cleanBase64.startsWith('data:')) {
    const commaIndex = cleanBase64.indexOf(',');
    if (commaIndex !== -1) {
      cleanBase64 = cleanBase64.substring(commaIndex + 1);
    }
  }
  cleanBase64 = cleanBase64.replace(/\s+/g, '');

  let buffer: Buffer;
  try {
    buffer = Buffer.from(cleanBase64, 'base64');
  } catch {
    return {
      valid: false,
      fileSizeBytes: 0,
      sha256Hash: '',
      cleanBase64: '',
      error: 'Malformed base64 encoding. Unable to decode document.',
    };
  }

  const fileSizeBytes = buffer.length;

  if (fileSizeBytes < MIN_EVIDENCE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      fileSizeBytes,
      sha256Hash: '',
      cleanBase64,
      error: 'File payload is too small or empty to be a valid document.',
    };
  }

  if (fileSizeBytes > maxSizeBytes) {
    const sizeMb = (fileSizeBytes / (1024 * 1024)).toFixed(2);
    const maxMb = (maxSizeBytes / (1024 * 1024)).toFixed(0);
    return {
      valid: false,
      fileSizeBytes,
      sha256Hash: '',
      cleanBase64,
      error: `File size (${sizeMb} MB) exceeds maximum allowed limit of ${maxMb} MB.`,
    };
  }

  // Cryptographic SHA-256 hash
  const sha256Hash = crypto.createHash('sha256').update(buffer).digest('hex');

  // Magic bytes inspection
  const detectedMime = detectMagicMimeType(buffer);
  if (!detectedMime) {
    return {
      valid: false,
      fileSizeBytes,
      sha256Hash,
      cleanBase64,
      error:
        'Unsupported or unrecognized file format. Only JPEG (.jpg/.jpeg), PNG (.png), WebP (.webp), and PDF (.pdf) documents are supported.',
    };
  }

  // If declared MIME was provided, ensure it's compatible
  if (declaredMimeType) {
    const normDeclared = declaredMimeType.toLowerCase().split(';')[0].trim();
    if (
      SUPPORTED_MIMES.includes(normDeclared as any) &&
      normDeclared !== detectedMime
    ) {
      // If declared differs from magic bytes (e.g., .png renamed to .jpg), we respect detected magic bytes
      // but warn if completely cross-family (e.g. pdf declared as jpeg)
      if (
        (normDeclared === 'application/pdf' && detectedMime !== 'application/pdf') ||
        (normDeclared !== 'application/pdf' && detectedMime === 'application/pdf')
      ) {
        return {
          valid: false,
          fileSizeBytes,
          sha256Hash,
          cleanBase64,
          error: `MIME type mismatch: declared '${normDeclared}' but file content matches '${detectedMime}'.`,
        };
      }
    }
  }

  return {
    valid: true,
    detectedMime,
    fileSizeBytes,
    sha256Hash,
    cleanBase64,
  };
}
