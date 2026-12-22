import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN } from '@/lib/format';

export default async function AdminStudentsPage() {
  const supabase = await createSupabaseServerClient();
  let students: Array<{
    id: string;
    student_id_code: string;
    full_name: string;
    mobile_number: string;
    is_minor: boolean;
    status: string;
    admission_date: string;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('students')
      .select('id,student_id_code,full_name,mobile_number,is_minor,status,admission_date')
      .order('created_at', { ascending: false })
      .limit(100);
    students = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Students Master (Module 07)</h1>
          <p className="mt-1 text-sm opacity-70">
            Unique Student IDs (`BW-YYYY-XXXX`), multi-course enrollments, guardian links, and preserved financial records.
          </p>
        </div>
        <Link href="/admin/admissions" className="rounded-full bg-bw-primary px-5 py-2 text-xs font-semibold text-white">
          Review Pending Admissions
        </Link>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {students.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Student ID</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Mobile</th>
                <th className="py-2 pr-4">Admitted</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-bold text-bw-primary">{s.student_id_code}</td>
                  <td className="py-3 pr-4 font-medium">
                    {s.full_name}
                    {s.is_minor && <span className="ml-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] text-amber-500">Minor</span>}
                  </td>
                  <td className="py-3 pr-4 tabular-nums">{s.mobile_number}</td>
                  <td className="py-3 pr-4 text-xs tabular-nums">{formatDateIN(s.admission_date)}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-500 capitalize">
                      {s.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-3">
                    <Link href={`/admin/students/${s.id}`} className="text-xs font-semibold text-bw-primary hover:underline">
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">
            No students enrolled yet. Students are created atomically when an approved admission reaches <code className="font-mono text-xs">student_id_generated</code>.
          </p>
        )}
      </div>
    </div>
  );
}
