import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN } from '@/lib/format';

export default async function AdminDemoClassesPage() {
  const supabase = await createSupabaseServerClient();
  let demos: Array<{
    id: string;
    full_name: string;
    phone: string;
    course_name: string;
    preferred_date: string | null;
    preferred_slot: string | null;
    learning_mode: string;
    status: string;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('demo_bookings')
      .select('id,full_name,phone,course_name,preferred_date,preferred_slot,learning_mode,status')
      .order('created_at', { ascending: false })
      .limit(100);
    demos = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Demo Classes (CRM)</h1>
        <p className="mt-1 text-sm opacity-70">
          Trial class requests submitted from the public website.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {demos.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4">Course</th>
                <th className="py-2 pr-4">Preferred Slot</th>
                <th className="py-2 pr-4">Mode</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {demos.map((d) => (
                <tr key={d.id}>
                  <td className="py-2.5 pr-4 font-medium">{d.full_name}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{d.phone}</td>
                  <td className="py-2.5 pr-4">{d.course_name}</td>
                  <td className="py-2.5 pr-4 text-xs">
                    {d.preferred_date ? formatDateIN(d.preferred_date) : 'Flexible'} · {d.preferred_slot || '—'}
                  </td>
                  <td className="py-2.5 pr-4 capitalize text-xs">{d.learning_mode}</td>
                  <td className="py-2.5">
                    <span className="rounded-full bg-bw-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-bw-primary capitalize">
                      {d.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No demo class requests recorded yet.</p>
        )}
      </div>
    </div>
  );
}
