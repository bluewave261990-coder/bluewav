import { describe, expect, it } from 'vitest';
import {
  evaluateNotificationConsent,
  NOTIFICATION_EVENTS,
  renderNotificationTemplate,
} from '@/lib/notifications/dispatcher';

describe('Notifications, templates & DPDP consent enforcement', () => {
  it('registers all 19 mandatory notification events', () => {
    expect(NOTIFICATION_EVENTS).toHaveLength(19);
  });

  it('interpolates template variables safely', () => {
    expect(
      renderNotificationTemplate('Hi {{name}}, fee ₹{{amount}} received for {{course}}.', {
        name: 'Arjun',
        amount: 2500,
        course: 'Acoustic Guitar',
      })
    ).toBe('Hi Arjun, fee ₹2500 received for Acoustic Guitar.');
  });

  it('enforces marketing opt-out and disabled channel preferences', () => {
    const basePrefs = {
      whatsapp_enabled: true,
      email_enabled: false,
      in_app_enabled: true,
      sms_enabled: false,
      marketing_opt_in: false,
    };

    expect(
      evaluateNotificationConsent({ channel: 'whatsapp', category: 'utility', prefs: basePrefs })
    ).toEqual({ allowed: true });

    expect(
      evaluateNotificationConsent({ channel: 'whatsapp', category: 'marketing', prefs: basePrefs })
    ).toEqual({ allowed: false, reason: 'skipped_no_consent' });

    expect(
      evaluateNotificationConsent({ channel: 'email', category: 'utility', prefs: basePrefs })
    ).toEqual({ allowed: false, reason: 'skipped_disabled' });
  });
});
