/**
 * Primary authorized Super Admin Google/Gmail email.
 * Can be extended via comma-separated ADMIN_ALLOWED_EMAILS env var (server-side).
 * Never stores passwords or secrets.
 */
export const DEFAULT_ADMIN_EMAIL = 'bluewave261990@gmail.com';

export const ALLOWED_ADMIN_STAFF_ROLES = new Set([
  'super_admin',
  'academy_admin',
  'receptionist',
  'accountant',
  'studio_manager',
  'sound_engineer',
]);

export function getAllowedAdminEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || process.env.NEXT_PUBLIC_PRIMARY_ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL;
  const list = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (!list.includes(DEFAULT_ADMIN_EMAIL)) {
    list.push(DEFAULT_ADMIN_EMAIL);
  }
  return Array.from(new Set(list));
}

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return getAllowedAdminEmails().includes(email.trim().toLowerCase());
}

/**
 * Prevents open-redirect attacks on OAuth ?next=... query parameters.
 */
export function sanitizeRedirectPath(nextPath: string | null | undefined, fallback = '/admin'): string {
  if (!nextPath) return fallback;
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  return trimmed;
}
