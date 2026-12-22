// All 19 Mandatory Notification Events (Master Prompt §31)
export const NOTIFICATION_EVENTS = [
  'new_enquiry',
  'admission_submitted',
  'admission_approved',
  'admission_rejected',
  'fee_payment_received',
  'upcoming_fee_due',
  'overdue_fees',
  'class_reminder',
  'class_cancellation',
  'class_rescheduling',
  'student_absence',
  'examination_schedule',
  'result_publication',
  'certificate_issued',
  'studio_booking_confirmation',
  'project_deadline',
  'project_completion',
  'equipment_maintenance',
  'employee_salary_notification',
] as const;

export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[number];
export type NotificationChannel = 'whatsapp' | 'email' | 'in_app' | 'sms';

export interface NotificationPrefs {
  whatsapp_enabled: boolean;
  email_enabled: boolean;
  in_app_enabled: boolean;
  sms_enabled: boolean;
  marketing_opt_in: boolean;
}

/**
 * Evaluates DPDP-safe consent & channel preference before sending ANY message.
 */
export function evaluateNotificationConsent(params: {
  channel: NotificationChannel;
  category: 'utility' | 'marketing';
  prefs: NotificationPrefs;
}): { allowed: boolean; reason?: 'skipped_no_consent' | 'skipped_disabled' } {
  const { channel, category, prefs } = params;

  const channelEnabled =
    channel === 'whatsapp'
      ? prefs.whatsapp_enabled
      : channel === 'email'
      ? prefs.email_enabled
      : channel === 'in_app'
      ? prefs.in_app_enabled
      : prefs.sms_enabled;

  if (!channelEnabled) {
    return { allowed: false, reason: 'skipped_disabled' };
  }

  if (category === 'marketing' && !prefs.marketing_opt_in) {
    return { allowed: false, reason: 'skipped_no_consent' };
  }

  return { allowed: true };
}

/**
 * Safe {{variable}} template renderer.
 */
export function renderNotificationTemplate(
  template: string,
  variables: Record<string, string | number>
): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(variables, key) ? String(variables[key]) : ''
  );
}

/**
 * Official Meta WhatsApp Business Cloud API sender (template-only, server-only).
 */
export async function sendWhatsAppTemplateMessage(params: {
  toPhoneE164: string;
  templateName: string;
  languageCode?: string;
  bodyParameters?: string[];
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneId || !token) {
    return { ok: false, error: 'WhatsApp Business API credentials not configured.' };
  }

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: params.toPhoneE164.replace(/\D/g, ''),
      type: 'template',
      template: {
        name: params.templateName,
        language: { code: params.languageCode || 'en' },
        components: params.bodyParameters?.length
          ? [
              {
                type: 'body',
                parameters: params.bodyParameters.map((text) => ({ type: 'text', text })),
              },
            ]
          : undefined,
      },
    }),
  });

  if (!res.ok) {
    return { ok: false, error: `Meta Graph API error (${res.status}).` };
  }

  const data = (await res.json()) as { messages?: Array<{ id?: string }> };
  return { ok: true, messageId: data.messages?.[0]?.id };
}

/**
 * Resend transactional email sender (server-only).
 */
export async function sendResendEmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<{ ok: boolean; messageId?: string; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM_ADDRESS;
  if (!apiKey || !from) {
    return { ok: false, error: 'Resend email credentials not configured.' };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [params.to],
      subject: params.subject,
      text: params.text,
    }),
  });

  if (!res.ok) {
    return { ok: false, error: `Resend API error (${res.status}).` };
  }

  const data = (await res.json()) as { id?: string };
  return { ok: true, messageId: data.id };
}
