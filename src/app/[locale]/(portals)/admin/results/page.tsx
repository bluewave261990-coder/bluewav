import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AdminResultsPage() {
  const supabase = await createSupabaseServerClient();
  let results: Array<{ id: string; marks_obtained: number; percentage: number; grade: string; passed: boolean; is_published: boolean }> = [];
  if (supabase) {
    const { data } = await supabase.from('examination_results').select('id,marks_obtained,percentage,grade,passed,is_published').order('created_at', { ascending: false }).limit(100);
    results = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Examination Results (Module 14)</h1>
        <p className="mt-1 text-sm opacity-70">Server-computed percentage, grade band, and pass/fail status. Only published results are visible to students and parents.</p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {results.length > 0 ? (
          <ul className="space-y-2 text-xs">
            {results.map((r) => (
              <li key={r.id} className="flex justify-between rounded-lg border border-current/10 p-3">
                <span>Marks: <strong>{r.marks_obtained}</strong> · {r.percentage}% · Grade <strong>{r.grade}</strong></span>
                <span className={r.passed ? 'text-emerald-500 font-semibold' : 'text-red-400 font-semibold'}>
                  {r.passed ? 'PASS' : 'FAIL'} ({r.is_published ? 'Published' : 'Hidden'})
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm opacity-70">No examination results recorded yet.</p>
        )}
      </div>
    </div>
  );
}
