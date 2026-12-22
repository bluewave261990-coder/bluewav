// Indian Locale, INR Currency, DD/MM/YYYY Date & Asia/Kolkata Timezone Helpers

export const STUDIO_TIMEZONE = 'Asia/Kolkata';

/**
 * Formats a numeric value as Indian Rupee (₹1,25,000.00 or ₹1,25,000).
 * Never uses floating point math for financial storage; accepts string or number for display.
 */
export function formatINR(amount: number | string | null | undefined, showDecimals = false): string {
  if (amount === null || amount === undefined || amount === '') return '—';
  const parsed = typeof amount === 'string' ? Number(amount) : amount;
  if (!Number.isFinite(parsed)) return '—';

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 2,
  }).format(parsed);
}

/**
 * Formats a Date or ISO timestamp into Indian DD/MM/YYYY format in Asia/Kolkata timezone.
 */
export function formatDateIN(input: Date | string | null | undefined): string {
  if (!input) return '—';
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '—';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: STUDIO_TIMEZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(date);

  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  const year = parts.find((p) => p.type === 'year')?.value ?? '';
  return `${day}/${month}/${year}`;
}

/**
 * Formats a Date or ISO timestamp into IST clock time (e.g. 05:30 PM).
 */
export function formatTimeIST(input: Date | string | null | undefined): string {
  if (!input) return '—';
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: STUDIO_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
    .format(date)
    .toUpperCase();
}

/**
 * Formats seconds into mm:ss for the audio player.
 */
export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || !Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Computes age in completed years from a YYYY-MM-DD birth date relative to Asia/Kolkata date.
 * Returns null for invalid dates.
 */
export function calculateAgeIST(dobISO: string, referenceDate: Date = new Date()): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobISO.trim());
  if (!match) return null;

  const birthYear = Number(match[1]);
  const birthMonth = Number(match[2]);
  const birthDay = Number(match[3]);

  if (birthMonth < 1 || birthMonth > 12 || birthDay < 1 || birthDay > 31) return null;

  // Verify real calendar date (prevents 2010-02-31 rolling over silently)
  const check = new Date(Date.UTC(birthYear, birthMonth - 1, birthDay));
  if (
    check.getUTCFullYear() !== birthYear ||
    check.getUTCMonth() !== birthMonth - 1 ||
    check.getUTCDate() !== birthDay
  ) {
    return null;
  }

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: STUDIO_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(referenceDate);

  const curYear = Number(parts.find((p) => p.type === 'year')?.value);
  const curMonth = Number(parts.find((p) => p.type === 'month')?.value);
  const curDay = Number(parts.find((p) => p.type === 'day')?.value);

  let age = curYear - birthYear;
  if (curMonth < birthMonth || (curMonth === birthMonth && curDay < birthDay)) {
    age -= 1;
  }
  return age < 0 ? null : age;
}

/**
 * Returns true when the person is classified as a child/minor under India's DPDP Act 2023 (< 18).
 */
export function isMinorUnderDPDP(dobISO: string, referenceDate: Date = new Date()): boolean {
  const age = calculateAgeIST(dobISO, referenceDate);
  return age !== null && age < 18;
}

/**
 * Returns the Indian Financial Year short key (e.g. '2627' for April 2026 – March 2027).
 */
export function getIndianFinancialYearKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: STUDIO_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === 'year')?.value);
  const month = Number(parts.find((p) => p.type === 'month')?.value);
  const startYear = month >= 4 ? year : year - 1;
  const endYear = startYear + 1;
  return `${String(startYear).slice(-2)}${String(endYear).slice(-2)}`;
}
