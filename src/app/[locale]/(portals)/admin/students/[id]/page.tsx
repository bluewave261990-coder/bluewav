import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { calculateAttendanceStats } from '@/lib/academy/scheduling';
import { formatDateIN, formatINR } from '@/lib/format';

export default async function AdminStudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return <div className="p-6 text-sm">Connect Supabase in .env.local.</div>;

  const [{ data: student }, { data: enrollments }, { data: attRows }] = await Promise.all([
    supabase.from('students').select('*').eq('id', id).maybeSingle(),
    supabase.from('enrollments').select('*,courses(name_en,course_code)').eq('student_id', id),
    supabase.from('attendance').select('status').eq('student_id', id),
  ]);

  if (!student) notFound();
  const attStats = calculateAttendanceStats((attRows ?? []).map((r) => r.status));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/students" className="text-xs text-bw-primary hover:underline">← All Students</Link>
        <h1 className="mt-1 font-display text-2xl font-extrabold">
          {student.full_name} <span className="font-mono text-base text-bw-primary">({student.student_id_code})</span>
        </h1>
        <p className="text-xs opacity-70">Admitted {formatDateIN(student.admission_date)} · Status: {student.status}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">Active Enrollments</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-bw-primary">{enrollments?.length ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">Attendance Rate</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-emerald-500">{attStats.percentage}%</p>
        </div>
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
          <p className="text-xs opacity-65">Sessions Tracked</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{attStats.totalTracked}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6">
        <h2 className="font-display text-lg font-bold mb-3">Course Enrollments (Frozen Fee Snapshots)</h2>
        {(enrollments ?? []).length > 0 ? (
          <ul className="space-y-2 text-sm">
            {(enrollments ?? []).map((en) => {
              const course = Array.isArray(en.courses) ? en.courses[0] : en.courses;
              return (
                <li key={en.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-current/10 p-3">
                  <span>
                    <strong>{course?.name_en || 'Course'}</strong> · <span className="capitalize text-xs opacity-70">{en.course_level} · {en.learning_mode}</span>
                  </span>
                  <span className="text-xs tabular-nums">
                    Agreed Monthly: {formatINR(en.agreed_monthly_fee)}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs opacity-70">No course enrollments recorded yet.</p>
        )}
      </div>
    </div>
  );
}
