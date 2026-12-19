/**
 * ShramShield AI - Extraction Resolver Utilities
 * Indian timezone and date/currency resolution
 */

import { rupeesToPaise, isValidISODate } from '../types/schema.types';

/**
 * Get current date string formatted as YYYY-MM-DD in Indian Standard Time (Asia/Kolkata).
 */
export const getISTDateString = (dateObj: Date = new Date()): string => {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(dateObj);
};

/**
 * Add or subtract days from a YYYY-MM-DD date string safely.
 */
export const shiftDateDays = (isoDateStr: string, daysOffset: number): string => {
  const parts = isoDateStr.split('-').map(Number);
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  date.setUTCDate(date.getUTCDate() + daysOffset);
  return date.toISOString().split('T')[0];
};

/**
 * Resolve relative or natural language date expressions given a reference date in IST.
 */
export const resolveRelativeDate = (
  expr: string | null | undefined,
  referenceDate: string
): string | null => {
  if (!expr || typeof expr !== 'string') return null;
  const clean = expr.trim().toLowerCase();

  // If already an ISO date YYYY-MM-DD
  if (isValidISODate(clean)) {
    return clean;
  }

  const baseDate = isValidISODate(referenceDate) ? referenceDate : getISTDateString();

  // Today
  if (
    clean === 'today' ||
    clean === 'aaj' ||
    clean.includes('आज') ||
    clean.includes('आजचा') ||
    clean.includes('आजचे')
  ) {
    return baseDate;
  }

  // Yesterday
  if (
    clean === 'yesterday' ||
    clean === 'kal' ||
    clean.includes('कल') ||
    clean.includes('काल') ||
    clean.includes('कालचा')
  ) {
    return shiftDateDays(baseDate, -1);
  }

  // Day before yesterday
  if (
    clean === 'day before yesterday' ||
    clean === 'parso' ||
    clean.includes('परसों') ||
    clean.includes('परवा')
  ) {
    return shiftDateDays(baseDate, -2);
  }

  // Tomorrow / future (for agreements starting tomorrow)
  if (
    clean === 'tomorrow' ||
    clean.includes('आने वाला कल') ||
    clean.includes('उद्या')
  ) {
    return shiftDateDays(baseDate, 1);
  }

  return null;
};

/**
 * Safely convert rupee amount to integer paise, returning null if invalid or negative.
 */
export const safeRupeesToPaise = (rupees: number | null | undefined): number | null => {
  if (rupees === null || rupees === undefined || isNaN(rupees) || rupees < 0) {
    return null;
  }
  return rupeesToPaise(rupees);
};
