import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AdminGuardiansPage() {
  const supabase = await createSupabaseServerClient();
  let guardians: Array<{
    id: string;
    full_name: string;
    relationship: string | null;
    mobile_number: string;
    email: string | null;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('guardians')
      .select('id,full_name,relationship,mobile_number,email')
      .order('created_at', { ascending: false });
    guardians = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Parents &amp; Guardians (Module 07)</h1>
        <p className="mt-1 text-sm opacity-70">
          Verified multi-child links required before Parent Portal access is granted under DPDP Act 2023.
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {guardians.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Guardian Name</th>
                <th className="py-2 pr-4">Relationship</th>
                <th className="py-2 pr-4">Mobile</th>
                <th className="py-2">Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {guardians.map((g) => (
                <tr key={g.id}>
                  <td className="py-2.5 pr-4 font-medium">{g.full_name}</td>
                  <td className="py-2.5 pr-4 text-xs">{g.relationship || '—'}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{g.mobile_number}</td>
                  <td className="py-2.5 text-xs">{g.email || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No guardian records yet.</p>
        )}
      </div>
    </div>
  );
}
