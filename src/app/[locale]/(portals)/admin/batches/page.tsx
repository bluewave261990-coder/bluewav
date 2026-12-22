import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AdminBatchesPage() {
  const supabase = await createSupabaseServerClient();
  let batches: Array<{
    id: string;
    batch_code: string;
    name: string;
    max_capacity: number;
    status: string;
    courses: { name_en: string } | { name_en: string }[] | null;
    faculty: { full_name: string } | { full_name: string }[] | null;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('batches')
      .select('id,batch_code,name,max_capacity,status,courses(name_en),faculty(full_name)')
      .order('created_at', { ascending: false });
    batches = (data ?? []) as typeof batches;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Batches &amp; Capacity (Module 09)</h1>
        <p className="mt-1 text-sm opacity-70">
          Unlimited batches with database-level <code className="font-mono text-xs">FOR UPDATE</code> capacity enforcement preventing over-enrollment.
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {batches.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Batch</th>
                <th className="py-2 pr-4">Course</th>
                <th className="py-2 pr-4">Faculty</th>
                <th className="py-2 pr-4">Max Capacity</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {batches.map((b) => {
                const c = Array.isArray(b.courses) ? b.courses[0] : b.courses;
                const f = Array.isArray(b.faculty) ? b.faculty[0] : b.faculty;
                return (
                  <tr key={b.id}>
                    <td className="py-2.5 pr-4 font-mono text-xs">{b.batch_code}</td>
                    <td className="py-2.5 pr-4 font-medium">{b.name}</td>
                    <td className="py-2.5 pr-4 text-xs">{c?.name_en || '—'}</td>
                    <td className="py-2.5 pr-4 text-xs">{f?.full_name || 'Unassigned'}</td>
                    <td className="py-2.5 pr-4 tabular-nums text-xs">{b.max_capacity}</td>
                    <td className="py-2.5 capitalize text-xs font-semibold text-bw-primary">{b.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No batches created yet. Use <code className="font-mono text-xs">POST /api/academy/batches</code> or connect Supabase to start scheduling.</p>
        )}
      </div>
    </div>
  );
}
