import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatINR } from '@/lib/format';

export default async function AdminEquipmentPage() {
  const supabase = await createSupabaseServerClient();
  let items: Array<{ id: string; asset_code: string; name: string; brand: string | null; model: string | null; condition: string; availability_status: string; purchase_cost: number }> = [];
  if (supabase) {
    const { data } = await supabase.from('equipment').select('id,asset_code,name,brand,model,condition,availability_status,purchase_cost').order('asset_code');
    items = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Equipment &amp; Inventory (Module 19)</h1>
          <p className="mt-1 text-sm opacity-70">Studio gear, academy instruments, serial numbers, OUT/IN tracking &amp; asset valuation.</p>
        </div>
        <a href="/api/reports/export/equipment" className="rounded-full border border-current/15 px-4 py-2 text-xs font-semibold">Export CSV</a>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {items.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65"><tr><th className="py-2 pr-4">Asset ID</th><th className="py-2 pr-4">Name</th><th className="py-2 pr-4">Condition</th><th className="py-2 pr-4">Status</th><th className="py-2">Cost</th></tr></thead>
            <tbody className="divide-y divide-current/10">
              {items.map((e) => (
                <tr key={e.id}><td className="py-2.5 pr-4 font-mono text-xs">{e.asset_code}</td><td className="py-2.5 pr-4 font-medium">{e.name}</td><td className="py-2.5 pr-4 capitalize text-xs">{e.condition}</td><td className="py-2.5 pr-4 capitalize text-xs text-bw-primary font-semibold">{e.availability_status}</td><td className="py-2.5 tabular-nums text-xs">{formatINR(e.purchase_cost)}</td></tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No equipment assets added yet.</p>
        )}
      </div>
    </div>
  );
}
