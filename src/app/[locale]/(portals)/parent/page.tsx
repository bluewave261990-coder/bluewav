import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'Parent Portal',
  robots: { index: false, follow: false },
};

const PARENT_MENU = [
  'Linked Student Profiles', 'Admission Information', 'Class Timetable',
  'Attendance', 'Fee Status', 'Payment History', 'Online Payment',
  'Progress Reports', 'Examination Results', 'Faculty Feedback',
  'Important Notifications',
];

export default async function ParentPortalPage() {
  const supabase = await createSupabaseServerClient();
  let linkedChildren: Array<{
    student_id: string;
    relationship: string;
    students: { full_name: string; student_id_code: string; status: string } | { full_name: string; student_id_code: string; status: string }[] | null;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('student_guardians')
      .select('student_id,relationship,students(full_name,student_id_code,status)')
      .eq('is_verified', true)
      .eq('can_view_portal', true);
    linkedChildren = (data ?? []) as typeof linkedChildren;
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <BlueWavesLogo />
        <Link href="/" className="text-xs text-bw-cyan hover:underline">← Website</Link>
      </div>
      <h1 className="font-display text-3xl font-extrabold text-white">Parent &amp; Guardian Dashboard</h1>
      <p className="mt-2 text-sm text-bw-muted">
        Supports multiple linked children. Access is strictly restricted via RLS to verified guardian relationships (DPDP Act 2023).
      </p>

      {linkedChildren.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {linkedChildren.map((lc) => {
            const stu = Array.isArray(lc.students) ? lc.students[0] : lc.students;
            return (
              <div key={lc.student_id} className="bw-card rounded-2xl p-5">
                <p className="font-mono text-xs text-bw-cyan">{stu?.student_id_code}</p>
                <p className="mt-1 font-display text-lg font-bold text-white">{stu?.full_name}</p>
                <p className="text-xs text-bw-muted capitalize">{lc.relationship} · {stu?.status}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
        {PARENT_MENU.map((item) => (
          <div key={item} className="bw-card rounded-xl p-4 text-xs font-medium text-white">
            {item}
          </div>
        ))}
      </div>
    </main>
  );
}
