import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AdminClientsPage() {
  const supabase = await createSupabaseServerClient();
  let clients: Array<{ id: string; client_code: string; full_name: string; company_name: string | null; phone: string; gstin: string | null }> = [];
  if (supabase) {
    const { data } = await supabase.from('clients').select('id,client_code,full_name,company_name,phone,gstin').order('created_at', { ascending: false }).limit(100);
    clients = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Clients Directory (Module 18)</h1>
        <p className="mt-1 text-sm opacity-70">Recording studio and production clients with GSTIN, project history, and optional Client Portal access.</p>
      </div>
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {clients.length > 0 ? (
          <ul className="space-y-2 text-sm">
            {clients.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between rounded-xl border border-current/10 p-3">
                <span><strong className="font-mono text-xs text-bw-primary">{c.client_code}</strong> · {c.full_name} {c.company_name ? `(${c.company_name})` : ''}</span>
                <span className="text-xs opacity-70">{c.phone}{c.gstin ? ` · GSTIN: ${c.gstin}` : ''}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm opacity-70">No clients added yet.</p>
        )}
      </div>
    </div>
  );
}
