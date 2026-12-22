import { createSupabaseServerClient } from '@/lib/supabase/server';
import { NOTIFICATION_EVENTS } from '@/lib/notifications/dispatcher';
import { formatDateIN, formatTimeIST } from '@/lib/format';

export default async function AdminNotificationsPage() {
  const supabase = await createSupabaseServerClient();
  let logs: Array<{
    id: string;
    event_key: string;
    channel: string;
    recipient: string;
    status: string;
    created_at: string;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('notification_delivery_logs')
      .select('id,event_key,channel,recipient,status,created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    logs = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Notifications &amp; Automation (Module 23)</h1>
        <p className="mt-1 text-sm opacity-70">
          Official Meta WhatsApp Business Cloud API, Resend transactional email, and in-app notifications with DPDP consent checks. No unauthorized bulk spam.
        </p>
      </div>

      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        <h2 className="font-display text-base font-bold mb-3">All {NOTIFICATION_EVENTS.length} Configured Events</h2>
        <div className="flex flex-wrap gap-2">
          {NOTIFICATION_EVENTS.map((evt) => (
            <span key={evt} className="rounded-full border border-current/15 px-3 py-1 text-[11px] font-mono">
              {evt}
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        <h2 className="font-display text-base font-bold mb-3">Recent Delivery Logs ({logs.length})</h2>
        {logs.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65"><tr><th className="py-2 pr-4">Time (IST)</th><th className="py-2 pr-4">Event</th><th className="py-2 pr-4">Channel</th><th className="py-2 pr-4">Recipient</th><th className="py-2">Status</th></tr></thead>
            <tbody className="divide-y divide-current/10">
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2 pr-4 text-xs tabular-nums">{formatDateIN(l.created_at)} {formatTimeIST(l.created_at)}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{l.event_key}</td>
                  <td className="py-2 pr-4 capitalize text-xs">{l.channel}</td>
                  <td className="py-2 pr-4 text-xs">{l.recipient}</td>
                  <td className="py-2 text-xs font-semibold text-bw-primary">{l.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No deliveries logged yet. Configure Meta WhatsApp &amp; Resend credentials in <code className="font-mono text-xs">.env.local</code> to activate outbound sending.</p>
        )}
      </div>
    </div>
  );
}
