import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

/**
 * Meta WhatsApp Business Cloud API Webhook verification handshake (GET).
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');

  if (mode === 'subscribe' && token && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge || '', { status: 200 });
  }
  return new NextResponse('Forbidden', { status: 403 });
}

/**
 * Delivery status webhook callback (POST).
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      entry?: Array<{
        changes?: Array<{
          value?: {
            statuses?: Array<{ id?: string; status?: string }>;
          };
        }>;
      }>;
    };

    const statuses = body.entry?.flatMap((e) => e.changes ?? []).flatMap((c) => c.value?.statuses ?? []) ?? [];
    if (statuses.length > 0 && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const admin = createSupabaseAdminClient();
      for (const st of statuses) {
        if (!st.id || !st.status) continue;
        const mapped =
          st.status === 'delivered' || st.status === 'read'
            ? 'delivered'
            : st.status === 'failed'
            ? 'failed'
            : 'sent';
        await admin
          .from('notification_delivery_logs')
          .update({ status: mapped })
          .eq('provider_message_id', st.id);
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
