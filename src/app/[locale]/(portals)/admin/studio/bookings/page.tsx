import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatINR, formatTimeIST } from '@/lib/format';

export default async function AdminStudioBookingsPage() {
  const supabase = await createSupabaseServerClient();
  let rows: Array<{
    id: string;
    booking_code: string;
    client_name: string;
    service_type: string;
    start_at: string;
    end_at: string;
    estimated_price: number;
    status: string;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('studio_bookings')
      .select('id,booking_code,client_name,service_type,start_at,end_at,estimated_price,status')
      .order('start_at', { ascending: false })
      .limit(100);
    rows = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Studio Bookings (Module 16)</h1>
        <p className="mt-1 text-sm opacity-70">Conflict-checked room &amp; sound engineer bookings protected by PostgreSQL <code className="font-mono text-xs">btree_gist</code> exclusion constraints.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {rows.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr><th className="py-2 pr-4">Code</th><th className="py-2 pr-4">Client</th><th className="py-2 pr-4">Service</th><th className="py-2 pr-4">Slot (IST)</th><th className="py-2 pr-4">Est.</th><th className="py-2">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs">{r.booking_code}</td>
                  <td className="py-2.5 pr-4 font-medium">{r.client_name}</td>
                  <td className="py-2.5 pr-4 text-xs">{r.service_type}</td>
                  <td className="py-2.5 pr-4 text-xs tabular-nums">{formatDateIN(r.start_at)} · {formatTimeIST(r.start_at)}–{formatTimeIST(r.end_at)}</td>
                  <td className="py-2.5 pr-4 text-xs tabular-nums">{formatINR(r.estimated_price)}</td>
                  <td className="py-2.5 capitalize text-xs font-semibold text-bw-primary">{r.status.replace(/_/g, ' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No studio bookings yet.</p>
        )}
      </div>
    </div>
  );
}
