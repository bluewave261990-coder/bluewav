import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatTimeIST } from '@/lib/format';

export default async function AdminTimetablePage() {
  const supabase = await createSupabaseServerClient();
  let sessions: Array<{
    id: string;
    start_at: string;
    end_at: string;
    session_type: string;
    status: string;
    batches: { name: string } | { name: string }[] | null;
    faculty: { full_name: string } | { full_name: string }[] | null;
    classrooms: { name: string } | { name: string }[] | null;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('class_sessions')
      .select('id,start_at,end_at,session_type,status,batches(name),faculty(full_name),classrooms(name)')
      .order('start_at', { ascending: true })
      .limit(100);
    sessions = (data ?? []) as typeof sessions;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Timetable &amp; Conflict Guard (Module 09)</h1>
        <p className="mt-1 text-sm opacity-70">
          Protected by PostgreSQL <code className="font-mono text-xs">btree_gist</code> exclusion constraints preventing overlapping faculty or classroom slots.
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {sessions.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Time (IST)</th>
                <th className="py-2 pr-4">Batch</th>
                <th className="py-2 pr-4">Faculty</th>
                <th className="py-2 pr-4">Room</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {sessions.map((s) => {
                const b = Array.isArray(s.batches) ? s.batches[0] : s.batches;
                const f = Array.isArray(s.faculty) ? s.faculty[0] : s.faculty;
                const r = Array.isArray(s.classrooms) ? s.classrooms[0] : s.classrooms;
                return (
                  <tr key={s.id}>
                    <td className="py-2.5 pr-4 text-xs tabular-nums">{formatDateIN(s.start_at)}</td>
                    <td className="py-2.5 pr-4 text-xs tabular-nums">{formatTimeIST(s.start_at)} – {formatTimeIST(s.end_at)}</td>
                    <td className="py-2.5 pr-4 font-medium">{b?.name || '—'}</td>
                    <td className="py-2.5 pr-4 text-xs">{f?.full_name || '—'}</td>
                    <td className="py-2.5 pr-4 text-xs">{r?.name || '—'}</td>
                    <td className="py-2.5 capitalize text-xs text-bw-primary font-semibold">{s.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No class sessions scheduled yet.</p>
        )}
      </div>
    </div>
  );
}
