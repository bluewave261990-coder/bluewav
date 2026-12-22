import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatINR } from '@/lib/format';

export default async function AdminInstallmentsPage() {
  const supabase = await createSupabaseServerClient();
  let rows: Array<{
    id: string;
    label: string;
    due_date: string;
    amount_due: number;
    amount_paid: number;
    status: string;
    students: { full_name: string; student_id_code: string } | { full_name: string; student_id_code: string }[] | null;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('fee_installments')
      .select('id,label,due_date,amount_due,amount_paid,status,students(full_name,student_id_code)')
      .order('due_date', { ascending: true })
      .limit(100);
    rows = (data ?? []) as typeof rows;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Installments &amp; Due Schedule</h1>
        <p className="mt-1 text-sm opacity-70">Upcoming, partial, paid, and overdue installment tracker (FIFO allocated on payment).</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {rows.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Due Date</th>
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Installment</th>
                <th className="py-2 pr-4">Due</th>
                <th className="py-2 pr-4">Paid</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {rows.map((r) => {
                const stu = Array.isArray(r.students) ? r.students[0] : r.students;
                return (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-4 text-xs tabular-nums">{formatDateIN(r.due_date)}</td>
                    <td className="py-2.5 pr-4 text-xs font-medium">{stu?.full_name || '—'} ({stu?.student_id_code})</td>
                    <td className="py-2.5 pr-4 text-xs">{r.label}</td>
                    <td className="py-2.5 pr-4 text-xs tabular-nums">{formatINR(r.amount_due, true)}</td>
                    <td className="py-2.5 pr-4 text-xs tabular-nums text-emerald-500">{formatINR(r.amount_paid, true)}</td>
                    <td className="py-2.5 capitalize text-xs font-semibold text-bw-primary">{r.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No installments scheduled yet.</p>
        )}
      </div>
    </div>
  );
}
