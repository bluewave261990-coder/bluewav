import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { ADMISSION_STATUS_LABELS, type AdmissionStatus } from '@/lib/admissions/workflow';
import { formatDateIN, formatINR } from '@/lib/format';
import { AlertTriangle } from 'lucide-react';

export default async function AdminAdmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const activeStatus = sp.status || 'all';
  const supabase = await createSupabaseServerClient();

  let rows: Array<{
    id: string;
    application_ref: string;
    full_name: string;
    mobile_number: string;
    is_minor: boolean;
    status: AdmissionStatus;
    potential_duplicate_of: string | null;
    total_payable_amount: number;
    submitted_at: string | null;
    created_at: string;
  }> = [];

  if (supabase) {
    let query = supabase
      .from('admission_applications')
      .select(
        'id,application_ref,full_name,mobile_number,is_minor,status,potential_duplicate_of,total_payable_amount,submitted_at,created_at'
      )
      .order('created_at', { ascending: false })
      .limit(100);
    if (activeStatus !== 'all') query = query.eq('status', activeStatus);
    const { data } = await query;
    rows = (data ?? []) as typeof rows;
  }

  const tabs = [
    ['all', 'All'],
    ['application_submitted', 'Submitted'],
    ['under_review', 'Under Review'],
    ['demo_class_scheduled', 'Demo'],
    ['approved', 'Approved'],
    ['fees_pending', 'Fees Pending'],
    ['admission_confirmed', 'Confirmed'],
    ['student_id_generated', 'ID Issued'],
    ['waitlisted', 'Waitlisted'],
    ['on_hold', 'On Hold'],
    ['rejected', 'Rejected'],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Online Admissions (Module 05)</h1>
          <p className="mt-1 text-sm opacity-70">
            Review applications, verify documents &amp; minor consents, manage lifecycle transitions, and issue unique Student IDs.
          </p>
        </div>
        <Link
          href="/admission"
          className="rounded-full bg-bw-primary px-5 py-2 text-xs font-semibold text-white"
        >
          + New Admission Form
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map(([val, label]) => (
          <Link
            key={val}
            href={val === 'all' ? '/admin/admissions' : `/admin/admissions?status=${val}`}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              activeStatus === val
                ? 'bg-bw-primary text-white'
                : 'border border-current/15 opacity-75 hover:opacity-100'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-current/10 bg-[var(--surface-card)] p-5">
        {rows.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-current/10 text-xs uppercase opacity-65">
              <tr>
                <th className="py-2 pr-4">Ref</th>
                <th className="py-2 pr-4">Applicant</th>
                <th className="py-2 pr-4">Mobile</th>
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Fees</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-4 font-mono text-xs">{r.application_ref}</td>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2 font-medium">
                      <span>{r.full_name}</span>
                      {r.is_minor && (
                        <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-500">
                          Minor
                        </span>
                      )}
                      {r.potential_duplicate_of && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                          <AlertTriangle className="h-3 w-3" /> Dup
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-4 tabular-nums">{r.mobile_number || '—'}</td>
                  <td className="py-3 pr-4 text-xs tabular-nums">
                    {formatDateIN(r.submitted_at || r.created_at)}
                  </td>
                  <td className="py-3 pr-4 text-xs tabular-nums">
                    {Number(r.total_payable_amount) > 0 ? formatINR(r.total_payable_amount) : 'TBD'}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded-full bg-bw-primary/15 px-2.5 py-0.5 text-[11px] font-semibold text-bw-primary">
                      {ADMISSION_STATUS_LABELS[r.status] || r.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <Link
                      href={`/admin/admissions/${r.id}`}
                      className="text-xs font-semibold text-bw-primary hover:underline"
                    >
                      Review →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm opacity-70">
            No admission applications found in this view (or connect Supabase &amp; apply migration{' '}
            <code className="font-mono text-xs">20261221000003_crm_admissions.sql</code>).
          </p>
        )}
      </div>
    </div>
  );
}
