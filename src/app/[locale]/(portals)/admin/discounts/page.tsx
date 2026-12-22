import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatINR } from '@/lib/format';

export default async function AdminDiscountsPage() {
  const supabase = await createSupabaseServerClient();
  let discounts: Array<{ id: string; code: string; name: string; discount_type: string; value: number; is_active: boolean }> = [];
  if (supabase) {
    const { data } = await supabase.from('discounts').select('id,code,name,discount_type,value,is_active').order('created_at', { ascending: false });
    discounts = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Discounts &amp; Scholarships</h1>
        <p className="mt-1 text-sm opacity-70">Approval-controlled concessions applied cleanly on the server without altering historical payments.</p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {discounts.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {discounts.map((d) => (
              <li key={d.id} className="flex justify-between rounded-xl border border-current/10 p-3">
                <span><strong className="font-mono text-xs">{d.code}</strong> — {d.name}</span>
                <span className="text-xs font-semibold text-bw-primary">
                  {d.discount_type === 'percent' ? `${d.value}%` : formatINR(d.value)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm opacity-70">No discount rules configured yet.</p>
        )}
      </div>
    </div>
  );
}
