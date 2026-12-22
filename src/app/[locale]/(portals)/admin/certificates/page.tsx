import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN } from '@/lib/format';

export default async function AdminCertificatesPage() {
  const supabase = await createSupabaseServerClient();
  let certs: Array<{
    id: string;
    certificate_number: string;
    verification_code: string;
    holder_name: string;
    title: string;
    certificate_type: string;
    issue_date: string;
    status: string;
  }> = [];

  if (supabase) {
    const { data } = await supabase
      .from('certificates')
      .select('id,certificate_number,verification_code,holder_name,title,certificate_type,issue_date,status')
      .order('created_at', { ascending: false })
      .limit(100);
    certs = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold">Certificates &amp; QR Verification (Module 15)</h1>
        <p className="mt-1 text-sm opacity-70">Unique certificate numbers with revocation tracking and minimal-exposure public QR verification.</p>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {certs.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Number</th>
                <th className="py-2 pr-4">Holder</th>
                <th className="py-2 pr-4">Title</th>
                <th className="py-2 pr-4">Issued</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {certs.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs font-bold text-bw-primary">{c.certificate_number}</td>
                  <td className="py-2.5 pr-4 font-medium">{c.holder_name}</td>
                  <td className="py-2.5 pr-4 text-xs">{c.title}</td>
                  <td className="py-2.5 pr-4 text-xs tabular-nums">{formatDateIN(c.issue_date)}</td>
                  <td className="py-2.5 pr-4 capitalize text-xs font-semibold">{c.status}</td>
                  <td className="py-2.5 flex gap-3 text-xs">
                    <a href={`/api/credentials/print/certificate/${c.id}`} target="_blank" rel="noreferrer" className="text-bw-primary font-semibold hover:underline">Print</a>
                    <a href={`/verify/certificate/${c.verification_code}`} target="_blank" rel="noreferrer" className="opacity-75 hover:underline">Verify</a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">No certificates issued yet.</p>
        )}
      </div>
    </div>
  );
}
