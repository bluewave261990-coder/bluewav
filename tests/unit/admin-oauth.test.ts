import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ADMIN_EMAIL,
  isAllowedAdminEmail,
  sanitizeRedirectPath,
} from '@/lib/auth/admin-config';

describe('Admin Google OAuth allowlist & safe redirect', () => {
  it('authorizes primary owner Gmail case-insensitively and blocks random emails', () => {
    expect(DEFAULT_ADMIN_EMAIL).toBe('bluewave261990@gmail.com');
    expect(isAllowedAdminEmail('bluewave261990@gmail.com')).toBe(true);
    expect(isAllowedAdminEmail('BlueWave261990@Gmail.com')).toBe(true);
    expect(isAllowedAdminEmail('random.hacker@gmail.com')).toBe(false);
    expect(isAllowedAdminEmail(null)).toBe(false);
  });

  it('prevents open-redirect attacks on OAuth next parameter', () => {
    expect(sanitizeRedirectPath('/admin/media/gallery')).toBe('/admin/media/gallery');
    expect(sanitizeRedirectPath('https://evil.example')).toBe('/admin');
    expect(sanitizeRedirectPath('//evil.example')).toBe('/admin');
    expect(sanitizeRedirectPath('/\\evil')).toBe('/admin');
  });
});
