/**
 * ShramShield AI - Shared Human-Readable Formatters & Multilingual Employer Matching
 * Phase 9.4.1: Eliminates raw paise, unformatted ISO dates, and raw database enums in UI.
 */

import type { EmploymentRecord } from '../types/records.types';

/**
 * Format integer paise as Indian Rupees (e.g., 540000 -> "₹5,400", 80050 -> "₹800.50")
 */
export function formatRupeesFromPaise(paise?: number | null, showDecimalsIfZero = false): string {
  if (paise === null || paise === undefined || Number.isNaN(paise)) return '—';
  const rupees = paise / 100;
  const hasFraction = !Number.isInteger(rupees);
  return `₹${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimalsIfZero || hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format rupee value directly (e.g., 5400 -> "₹5,400")
 */
export function formatRupees(rupees?: number | null, showDecimalsIfZero = false): string {
  if (rupees === null || rupees === undefined || Number.isNaN(rupees)) return '—';
  const hasFraction = !Number.isInteger(rupees);
  return `₹${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: showDecimalsIfZero || hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Format ISO YYYY-MM-DD or timestamp into human-readable Indian date (e.g., "12 Dec 2026")
 */
export function formatDisplayDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  try {
    // Handle YYYY-MM-DD safely without timezone drift
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    let d: Date;
    if (dateOnlyMatch) {
      d = new Date(
        Number(dateOnlyMatch[1]),
        Number(dateOnlyMatch[2]) - 1,
        Number(dateOnlyMatch[3])
      );
    } else {
      d = new Date(dateStr);
    }
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export function formatWageType(wageType?: string | null): string {
  switch (wageType) {
    case 'daily':
      return 'Daily Wage';
    case 'hourly':
      return 'Hourly Wage';
    case 'monthly':
      return 'Monthly Salary';
    case 'piece_rate':
      return 'Piece Rate';
    default:
      return wageType ? wageType.replace(/_/g, ' ') : '—';
  }
}

export function formatWageUnitSuffix(wageType?: string | null, pieceRateUnit?: string | null): string {
  switch (wageType) {
    case 'daily':
      return '/ day';
    case 'hourly':
      return '/ hr';
    case 'monthly':
      return '/ month';
    case 'piece_rate':
      return pieceRateUnit ? `/ ${pieceRateUnit}` : '/ piece';
    default:
      return '';
  }
}

export function formatPaymentMode(mode?: string | null): string {
  switch (mode) {
    case 'cash':
      return 'Cash';
    case 'upi':
      return 'UPI';
    case 'bank_transfer':
      return 'Bank Transfer';
    case 'cheque':
      return 'Cheque';
    case 'unpaid':
      return 'Unpaid / Promised';
    case 'other':
      return 'Other';
    default:
      return mode ? mode.replace(/_/g, ' ') : '—';
  }
}

export function formatPaymentStatus(status?: string | null, isPromised?: boolean): string {
  if (isPromised || status === 'pending') return 'Promised (Not Received)';
  switch (status) {
    case 'full':
      return 'Received (Full)';
    case 'partial':
      return 'Received (Partial)';
    case 'delayed':
      return 'Delayed';
    case 'disputed':
      return 'Disputed';
    default:
      return status ? status.replace(/_/g, ' ') : '—';
  }
}

export function formatVerificationStatus(status?: string | null): string {
  switch (status) {
    case 'worker_confirmed':
      return 'Worker Confirmed';
    case 'voice_logged':
      return 'Worker Confirmed (Voice)';
    case 'worker_asserted':
      return 'Worker Reported';
    case 'document_matched':
      return 'Matched with Uploaded File';
    case 'employer_confirmed':
      return 'Employer Confirmed';
    case 'unverified':
      return 'Unverified Draft';
    default:
      return 'Worker Confirmed';
  }
}

export function formatAttendanceStatus(status?: string | null): string {
  switch (status) {
    case 'present':
      return 'Present';
    case 'half_day':
      return 'Half Day';
    case 'absent':
      return 'Absent';
    case 'overtime_only':
      return 'Overtime Only';
    default:
      return status ? status.replace(/_/g, ' ') : 'Present';
  }
}

export function formatEmploymentStatus(status?: string | null): string {
  switch (status) {
    case 'active':
      return 'Active';
    case 'completed':
      return 'Completed';
    case 'terminated':
      return 'Ended';
    case 'disputed':
      return 'Disputed';
    default:
      return status ? status.replace(/_/g, ' ') : 'Active';
  }
}

export function formatInputSource(source?: string | null): string {
  switch (source) {
    case 'voice_recording':
      return 'Microphone Recording';
    case 'audio_upload':
      return 'Uploaded Audio';
    case 'manual_text':
      return 'Manual Text Entry';
    default:
      return 'Manual Entry';
  }
}

export function formatLanguageLabel(lang?: string | null): string {
  switch (lang) {
    case 'en':
      return 'English';
    case 'hi':
      return 'Hindi (हिंदी)';
    case 'mr':
      return 'Marathi (मराठी)';
    case 'mixed':
      return 'Multilingual';
    default:
      return 'Auto-detected';
  }
}

// =========================================================================
// EN / HI / MR Employer & Contractor Matching (Devanagari -> Latin Transliteration)
// =========================================================================

const DEVANAGARI_MAP: Record<string, string> = {
  अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ऋ: 'ri',
  ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au', अं: 'an', अः: 'ah',
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', ङ: 'ng',
  च: 'ch', छ: 'chh', ज: 'j', झ: 'jh', ञ: 'ny',
  ट: 't', ठ: 'th', ड: 'd', ढ: 'dh', ण: 'n',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n',
  प: 'p', फ: 'ph', ब: 'b', भ: 'bh', म: 'm',
  य: 'y', र: 'r', ल: 'l', ळ: 'l', व: 'v',
  श: 'sh', ष: 'sh', स: 's', ह: 'h',
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u',
  'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
  'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': '', '़': '',
};

const STOP_WORDS = new Set([
  'ji', 'sir', 'bhai', 'sahab', 'saheb', 'seth', 'sheth', 'contractor',
  'thekedar', 'mukadam', 'company', 'enterprises', 'pvt', 'ltd', 'private',
  'limited', 'co', 'and', 'construction', 'constructions', 'builders', 'infra',
  'works', 'site', 'karkhana', 'factory',
]);

function transliterateToLatin(input: string): string {
  let out = '';
  for (const ch of input) {
    out += DEVANAGARI_MAP[ch] !== undefined ? DEVANAGARI_MAP[ch] : ch;
  }
  return out
    .toLowerCase()
    .replace(/aa/g, 'a')
    .replace(/ee/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/ph/g, 'f')
    .replace(/v/g, 'w')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeNormalized(str: string): string[] {
  const tokens = transliterateToLatin(str)
    .split(' ')
    .filter((t) => t.length >= 2);
  const meaningful = tokens.filter((t) => !STOP_WORDS.has(t));
  return meaningful.length > 0 ? meaningful : tokens;
}

function diceSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.88;
  const bigrams = (s: string) => {
    const set = new Set<string>();
    for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
    return set;
  };
  const sa = bigrams(a);
  const sb = bigrams(b);
  if (sa.size === 0 || sb.size === 0) return 0;
  let overlap = 0;
  sa.forEach((bg) => {
    if (sb.has(bg)) overlap++;
  });
  return (2 * overlap) / (sa.size + sb.size);
}

export interface EmployerMatchSuggestion {
  employment: EmploymentRecord;
  score: number;
  matchedField: string;
}

/**
 * Matches extracted employer/contractor/workplace text (in English, Hindi, or Marathi)
 * against the worker's existing Employment Agreements.
 */
export function findMatchingEmployments(
  candidates: Array<string | null | undefined>,
  employments: EmploymentRecord[]
): EmployerMatchSuggestion[] {
  const queryStrings = candidates
    .map((c) => (c || '').trim())
    .filter((c) => c.length >= 2);

  if (queryStrings.length === 0 || employments.length === 0) return [];

  const matches: EmployerMatchSuggestion[] = [];

  for (const emp of employments) {
    let bestScore = 0;
    let matchedField = 'employerName';

    const targets: Array<{ label: string; value: string }> = [
      { label: 'Employer Name', value: emp.employerName || '' },
      { label: 'Workplace', value: emp.workplaceName || '' },
    ].filter((t) => t.value.trim().length >= 2);

    for (const q of queryStrings) {
      const qNorm = transliterateToLatin(q);
      const qTokens = tokenizeNormalized(q);

      for (const target of targets) {
        const tNorm = transliterateToLatin(target.value);
        const tTokens = tokenizeNormalized(target.value);

        const fullScore = diceSimilarity(qNorm, tNorm);
        let tokenScore = 0;
        for (const qt of qTokens) {
          for (const tt of tTokens) {
            const s = diceSimilarity(qt, tt);
            if (s > tokenScore) tokenScore = s;
          }
        }

        const score = Math.max(fullScore, tokenScore * 0.95);
        if (score > bestScore) {
          bestScore = score;
          matchedField = target.label;
        }
      }
    }

    if (bestScore >= 0.55) {
      matches.push({ employment: emp, score: bestScore, matchedField });
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 3);
}
