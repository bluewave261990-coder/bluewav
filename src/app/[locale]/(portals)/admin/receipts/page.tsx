import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatINR } from '@/lib/format';

export default async function AdminReceiptsPage() {
  const supabase = await createSupabaseServerClient();
  let receipts: Array<{
    id: string;
    receipt_number: string;
    issued_to_name: string;
    amount: number;
    payment_mode: string;
    issued_at: string;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('receipts')
      .select('id,receipt_number,issued_to_name,amount,payment_mode,issued_at')
      .order('issued_at', { ascending: false })
      .limit(100);
    receipts = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Receipts Registry (Immutable)</h1>
        <p className="mt-1 text-sm opacity-70">Unique gap-controlled receipt numbers (`BW-REC-FY-XXXX`) with branded A4 print/PDF views.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {receipts.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Receipt No</th>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Issued To</th>
                <th className="py-2 pr-4">Mode</th>
                <th className="py-2 pr-4">Amount</th>
                <th className="py-2">Print</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {receipts.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs font-bold text-bw-primary">{r.receipt_number}</td>
                  <td className="py-2.5 pr-4 text-xs tabular-nums">{formatDateIN(r.issued_at)}</td>
                  <td className="py-2.5 pr-4 font-medium">{r.issued_to_name}</td>
                  <td className="py-2.5 pr-4 capitalize text-xs">{r.payment_mode.replace(/_/g, ' ')}</td>
                  <td className="py-2.5 pr-4 tabular-nums text-xs font-semibold">{formatINR(r.amount, true)}</td>
                  <td className="py-2.5">
                    <a href={`/api/receipts/${r.id}/print`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-bw-primary hover:underline">
                      Print / PDF →
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No receipts issued yet.</p>
        )}
      </div>
    </div>
  );
}
