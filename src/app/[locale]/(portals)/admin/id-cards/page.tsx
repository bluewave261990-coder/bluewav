import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN } from '@/lib/format';

export default async function AdminIdCardsPage() {
  const supabase = await createSupabaseServerClient();
  let cards: Array<{
    id: string;
    card_number: string;
    student_id_code: string;
    holder_name: string;
    course_label: string | null;
    valid_until: string | null;
    status: string;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('student_id_cards')
      .select('id,card_number,student_id_code,holder_name,course_label,valid_until,status')
      .order('created_at', { ascending: false })
      .limit(100);
    cards = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Digital Student ID Cards (Module 15)</h1>
        <p className="mt-1 text-sm opacity-70">Branded ID cards with unique Student ID, validity date, and QR verification link.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {cards.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Card No</th>
                <th className="py-2 pr-4">Student ID</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Valid Until</th>
                <th className="py-2">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {cards.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs">{c.card_number}</td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-bw-primary font-bold">{c.student_id_code}</td>
                  <td className="py-2.5 pr-4 font-medium">{c.holder_name}</td>
                  <td className="py-2.5 pr-4 text-xs tabular-nums">{formatDateIN(c.valid_until)}</td>
                  <td className="py-2.5">
                    <a href={`/api/credentials/print/id-card/${c.id}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-bw-primary hover:underline">Print →</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No Student ID cards generated yet.</p>
        )}
      </div>
    </div>
  );
}
