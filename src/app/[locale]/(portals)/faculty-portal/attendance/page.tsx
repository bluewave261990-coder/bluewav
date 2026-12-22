import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { MobileAttendanceClient } from '@/components/academy/MobileAttendanceClient';

export const metadata = {
  title: 'Mark Attendance — Faculty',
  robots: { index: false, follow: false },
};

export default async function FacultyAttendancePage() {
  const supabase = await createSupabaseServerClient();
  let sessions: Array<{
    id: string;
    batch_id: string;
    start_at: string;
    batches: { name: string } | { name: string }[] | null;
  }> = [];
  let students: Array<{ id: string; student_id_code: string; full_name: string }> = [];

  if (supabase) {
    const { data: sessRows } = await supabase
      .from('class_sessions')
      .select('id,batch_id,start_at,batches(name)')
      .eq('status', 'scheduled')
      .order('start_at', { ascending: true })
      .limit(1);
    sessions = (sessRows ?? []) as typeof sessions;

    if (sessions[0]) {
      const { data: bs } = await supabase
        .from('batch_students')
        .select('students(id,student_id_code,full_name)')
        .eq('batch_id', sessions[0].batch_id)
        .eq('status', 'active');
      students = (bs ?? [])
        .map((row) => (Array.isArray(row.students) ? row.students[0] : row.students))
        .filter(Boolean) as typeof students;
    }
  }

  const activeSession = sessions[0];
  const batchObj = activeSession
    ? Array.isArray(activeSession.batches)
      ? activeSession.batches[0]
      : activeSession.batches
    : null;

  return (
    <main className="mx-auto min-h-screen max-w-xl px-4 py-10">
      <div className="mb-6 flex items-center justify-between">
        <BlueWavesLogo compact />
        <Link href="/faculty-portal" className="text-xs text-bw-cyan hover:underline">
          ← Faculty Dashboard
        </Link>
      </div>
      <h1 className="font-display text-2xl font-extrabold text-white">Mark Attendance</h1>
      <p className="mt-1 mb-6 text-xs text-bw-muted">
        Mobile-first attendance with offline draft queue &amp; duplicate-proof sync IDs. Strictly scoped to your assigned batches via RLS.
      </p>

      {activeSession && students.length > 0 ? (
        <div className="space-y-4">
          <div className="bw-card rounded-xl px-4 py-3 text-xs text-bw-cyan font-semibold">
            Active Batch: {batchObj?.name || 'Assigned Batch'}
          </div>
          <MobileAttendanceClient
            sessionId={activeSession.id}
            batchId={activeSession.batch_id}
            students={students}
          />
        </div>
      ) : (
        <div className="bw-card rounded-2xl p-6 text-sm text-bw-muted">
          No active scheduled sessions or enrolled batch students found yet. Once sessions are
          assigned to your faculty account in Supabase, they will appear here automatically.
        </div>
      )}
    </main>
  );
}
