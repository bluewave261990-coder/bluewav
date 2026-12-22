import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatTimeIST } from '@/lib/format';

export default async function AdminAttendancePage() {
  const supabase = await createSupabaseServerClient();
  let corrections: Array<{
    id: string;
    old_status: string;
    new_status: string;
    reason: string;
    corrected_at: string;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('attendance_corrections')
      .select('id,old_status,new_status,reason,corrected_at')
      .order('corrected_at', { ascending: false })
      .limit(50);
    corrections = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Attendance &amp; Correction Audit Trail (Module 10)</h1>
        <p className="mt-1 text-sm opacity-70">
          Every attendance adjustment requires a mandatory reason and is recorded in the immutable <code className="font-mono text-xs">attendance_corrections</code> audit table.
        </p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        <h2 className="font-display text-base font-bold mb-3">Recent Corrections ({corrections.length})</h2>
        {corrections.length > 0 ? (
          <ul className="space-y-2 text-xs">
            {corrections.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-current/10 p-3">
                <span>
                  <strong>{c.old_status}</strong> → <strong className="text-bw-primary">{c.new_status}</strong> · {c.reason}
                </span>
                <span className="opacity-60 tabular-nums">{formatDateIN(c.corrected_at)} {formatTimeIST(c.corrected_at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs opacity-70">No attendance corrections logged yet.</p>
        )}
      </div>
    </div>
  );
}
