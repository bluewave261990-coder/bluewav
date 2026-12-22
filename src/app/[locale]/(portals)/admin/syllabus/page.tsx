import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AdminSyllabusPage() {
  const supabase = await createSupabaseServerClient();
  let versions: Array<{
    id: string;
    version_number: number;
    title: string;
    is_active: boolean;
    courses: { name_en: string } | { name_en: string }[] | null;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('course_versions')
      .select('id,version_number,title,is_active,courses(name_en)')
      .order('created_at', { ascending: false });
    versions = (data ?? []) as typeof versions;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Course Syllabus &amp; Versioning (Module 08)</h1>
        <p className="mt-1 text-sm opacity-70">
          Module-wise and lesson-wise course versions preserve historical syllabus agreements for existing students.
        </p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {versions.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {versions.map((v) => {
              const c = Array.isArray(v.courses) ? v.courses[0] : v.courses;
              return (
                <li key={v.id} className="flex justify-between rounded-xl border border-current/10 p-3">
                  <span><strong>{c?.name_en || 'Course'}</strong> — v{v.version_number}: {v.title}</span>
                  <span className="text-xs font-semibold text-bw-primary">{v.is_active ? 'Active' : 'Archived'}</span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm opacity-70">No course syllabus versions created yet. Connect Supabase to author module-wise lessons.</p>
        )}
      </div>
    </div>
  );
}
