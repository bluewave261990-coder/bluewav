import { createSupabaseServerClient } from '@/lib/supabase/server';

export default async function AdminFacultyPage() {
  const supabase = await createSupabaseServerClient();
  let faculty: Array<{
    id: string;
    faculty_code: string;
    full_name: string;
    phone: string;
    specialization: string | null;
    employment_type: string;
    pay_model: string;
    is_active: boolean;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('faculty')
      .select('id,faculty_code,full_name,phone,specialization,employment_type,pay_model,is_active')
      .order('created_at', { ascending: false });
    faculty = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Faculty Management (Module 12)</h1>
        <p className="mt-1 text-sm opacity-70">
          Private operational &amp; compensation records kept strictly separate from the public faculty showcase.
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {faculty.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">ID</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Specialization</th>
                <th className="py-2 pr-4">Employment</th>
                <th className="py-2 pr-4">Pay Model</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {faculty.map((f) => (
                <tr key={f.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs">{f.faculty_code}</td>
                  <td className="py-2.5 pr-4 font-medium">{f.full_name}</td>
                  <td className="py-2.5 pr-4 text-xs">{f.specialization || '—'}</td>
                  <td className="py-2.5 pr-4 capitalize text-xs">{f.employment_type.replace(/_/g, ' ')}</td>
                  <td className="py-2.5 pr-4 capitalize text-xs">{f.pay_model.replace(/_/g, ' ')}</td>
                  <td className="py-2.5 text-xs font-semibold text-emerald-500">{f.is_active ? 'Active' : 'Inactive'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No faculty records added yet.</p>
        )}
      </div>
    </div>
  );
}
