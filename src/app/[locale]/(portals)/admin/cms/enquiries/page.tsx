import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatDateIN, formatTimeIST } from '@/lib/format';

export default async function AdminEnquiriesPage() {
  const supabase = await createSupabaseServerClient();
  let crmRows: Array<{
    id: string;
    enquiry_code: string;
    full_name: string;
    phone: string;
    email: string | null;
    interested_in: string | null;
    source: string;
    pipeline_status: string;
    potential_duplicate_of: string | null;
    created_at: string;
  }> = [];
  let webRows: Array<{
    id: string;
    enquiry_type: string;
    full_name: string;
    phone: string;
    email: string | null;
    interested_in: string | null;
    status: string;
    created_at: string;
  }> = [];

  if (supabase) {
    const [crmRes, webRes] = await Promise.all([
      supabase
        .from('enquiries')
        .select('id,enquiry_code,full_name,phone,email,interested_in,source,pipeline_status,potential_duplicate_of,created_at')
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('contact_enquiries')
        .select('id,enquiry_type,full_name,phone,email,interested_in,status,created_at')
        .order('created_at', { ascending: false })
        .limit(50),
    ]);
    crmRows = crmRes.data ?? [];
    webRows = webRes.data ?? [];
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Enquiries &amp; CRM Pipeline (Module 06)</h1>
          <p className="mt-1 text-sm opacity-70">
            Track leads from Website, WhatsApp, Telephone, Walk-in, Instagram, Facebook, Referral &amp; Workshops with direct conversion to Online Admission.
          </p>
        </div>
        <Link href="/admin/crm/demos" className="rounded-full border border-current/15 px-4 py-2 text-xs font-semibold">
          View Demo Classes →
        </Link>
      </div>

      {/* CRM Enquiries */}
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        <h2 className="font-display text-base font-bold mb-3">Structured CRM Leads ({crmRows.length})</h2>
        {crmRows.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4">Source</th>
                <th className="py-2 pr-4">Stage</th>
                <th className="py-2">Convert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {crmRows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-4 font-mono text-xs">{r.enquiry_code}</td>
                  <td className="py-2.5 pr-4 font-medium">
                    {r.full_name}
                    {r.potential_duplicate_of && <span className="ml-2 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] text-red-400">Dup</span>}
                  </td>
                  <td className="py-2.5 pr-4 tabular-nums">{r.phone}</td>
                  <td className="py-2.5 pr-4 capitalize text-xs">{r.source}</td>
                  <td className="py-2.5 pr-4">
                    <span className="rounded-full bg-bw-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-bw-primary capitalize">
                      {r.pipeline_status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-2.5">
                    <Link
                      href={`/admission?enquiry_id=${r.id}&name=${encodeURIComponent(r.full_name)}&phone=${encodeURIComponent(r.phone)}&email=${encodeURIComponent(r.email || '')}`}
                      className="text-xs font-semibold text-bw-primary hover:underline"
                    >
                      → Admission
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs opacity-70">No structured CRM leads yet.</p>
        )}
      </div>

      {/* Website Contact Enquiries */}
      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        <h2 className="font-display text-base font-bold mb-3">Website Form Submissions ({webRows.length})</h2>
        {webRows.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Date (IST)</th>
                <th className="py-2 pr-4">Name</th>
                <th className="py-2 pr-4">Phone</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Interest</th>
                <th className="py-2">Convert</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {webRows.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-4 text-xs tabular-nums whitespace-nowrap">
                    {formatDateIN(r.created_at)} {formatTimeIST(r.created_at)}
                  </td>
                  <td className="py-2.5 pr-4 font-medium">{r.full_name}</td>
                  <td className="py-2.5 pr-4 tabular-nums">{r.phone}</td>
                  <td className="py-2.5 pr-4 capitalize text-xs">{r.enquiry_type.replace(/_/g, ' ')}</td>
                  <td className="py-2.5 pr-4 text-xs">{r.interested_in || '—'}</td>
                  <td className="py-2.5">
                    <Link
                      href={`/admission?name=${encodeURIComponent(r.full_name)}&phone=${encodeURIComponent(r.phone)}&email=${encodeURIComponent(r.email || '')}`}
                      className="text-xs font-semibold text-bw-primary hover:underline"
                    >
                      → Admission
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-xs opacity-70">No website contact submissions yet.</p>
        )}
      </div>
    </div>
  );
}
