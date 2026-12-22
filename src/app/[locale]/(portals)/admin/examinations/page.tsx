import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN } from '@/lib/format';

export default async function AdminExaminationsPage() {
  const supabase = await createSupabaseServerClient();
  let exams: Array<{ id: string; name: string; exam_type: string; exam_date: string; max_marks: number; passing_marks: number; results_published: boolean }> = [];
  if (supabase) {
    const { data } = await supabase.from('examinations').select('id,name,exam_type,exam_date,max_marks,passing_marks,results_published').order('exam_date', { ascending: false }).limit(50);
    exams = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Examinations &amp; Assessments (Module 14)</h1>
        <p className="mt-1 text-sm opacity-70">Practical, theory, vocal, instrument, rhythm, and final exams with server-computed grades.</p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {exams.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr><th className="py-2 pr-4">Exam</th><th className="py-2 pr-4">Type</th><th className="py-2 pr-4">Date</th><th className="py-2 pr-4">Marks</th><th className="py-2">Published</th></tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {exams.map((e) => (
                <tr key={e.id}>
                  <td className="py-2.5 pr-4 font-medium">{e.name}</td>
                  <td className="py-2.5 pr-4 capitalize text-xs">{e.exam_type}</td>
                  <td className="py-2.5 pr-4 text-xs tabular-nums">{formatDateIN(e.exam_date)}</td>
                  <td className="py-2.5 pr-4 text-xs tabular-nums">{e.passing_marks} / {e.max_marks}</td>
                  <td className="py-2.5 text-xs font-semibold text-bw-primary">{e.results_published ? 'Yes' : 'Draft'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No examinations scheduled yet.</p>
        )}
      </div>
    </div>
  );
}
