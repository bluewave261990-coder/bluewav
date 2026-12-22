import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatINR } from '@/lib/format';

export default async function AdminStudioRoomsPage() {
  const supabase = await createSupabaseServerClient();
  let rooms: Array<{ id: string; name_en: string; max_capacity: number | null; hourly_rate: number | null; half_day_rate: number | null; full_day_rate: number | null; status: string }> = [];
  if (supabase) {
    const { data } = await supabase.from('studio_rooms').select('id,name_en,max_capacity,hourly_rate,half_day_rate,full_day_rate,status').order('sort_order', { ascending: true });
    rooms = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Studio Rooms (Module 03)</h1>
        <p className="mt-1 text-sm opacity-70">Multi-room capacity, equipment links, hourly/half-day/full-day pricing, and maintenance windows.</p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {rooms.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {rooms.map((r) => (
              <li key={r.id} className="flex flex-wrap justify-between rounded-xl border border-current/10 p-3">
                <span><strong>{r.name_en}</strong> (Cap: {r.max_capacity ?? '—'})</span>
                <span className="text-xs tabular-nums">Hr: {formatINR(r.hourly_rate)} · Half: {formatINR(r.half_day_rate)} · Full: {formatINR(r.full_day_rate)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm opacity-70">No studio rooms configured yet. Add verified studio rooms once connected to Supabase.</p>
        )}
      </div>
    </div>
  );
}
