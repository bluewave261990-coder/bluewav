import { notFound } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AdmissionReviewPanel } from '@/components/admissions/AdmissionReviewPanel';
import { ADMISSION_STATUS_LABELS, type AdmissionStatus } from '@/lib/admissions/workflow';
import { formatDateIN, formatINR, formatTimeIST } from '@/lib/format';

export default async function AdminAdmissionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return (
      <div className="rounded-2xl border border-current/10 p-8 text-sm">
        Connect Supabase in <code className="font-mono">.env.local</code> to review applications.
      </div>
    );
  }

  const [{ data: app }, { data: history }, { data: docs }, { data: consents }] = await Promise.all([
    supabase.from('admission_applications').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('admission_status_history')
      .select('id,from_status,to_status,reason,changed_at')
      .eq('application_id', id)
      .order('changed_at', { ascending: false }),
    supabase
      .from('admission_documents')
      .select('id,document_type,file_name,mime_type,file_size_bytes,verification_status')
      .eq('application_id', id),
    supabase
      .from('admission_consents')
      .select('id,consent_type,is_granted,acknowledgement_name,recorded_at')
      .eq('application_id', id),
  ]);

  if (!app) notFound();

  const courses = Array.isArray(app.selected_courses) ? app.selected_courses : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link href="/admin/admissions" className="text-xs text-bw-primary hover:underline">
            ← All Admissions
          </Link>
          <h1 className="mt-1 font-display text-2xl font-extrabold">
            {app.full_name} <span className="font-mono text-base opacity-60">({app.application_ref})</span>
          </h1>
          <p className="text-xs opacity-70">
            Submitted: {formatDateIN(app.submitted_at || app.created_at)} · Status:{' '}
            <strong>{ADMISSION_STATUS_LABELS[app.status as AdmissionStatus] || app.status}</strong>
          </p>
        </div>
      </div>

      <AdmissionReviewPanel
        applicationId={app.id}
        currentStatus={app.status as AdmissionStatus}
        defaultCourseFee={Number(app.course_fee_amount ?? 0)}
        defaultBatch={app.assigned_batch_label || ''}
        defaultFaculty={app.assigned_faculty_label || ''}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6 space-y-2 text-sm">
          <h2 className="font-display text-base font-bold mb-2">Personal &amp; Guardian Details</h2>
          <p><span className="opacity-65">Mobile:</span> {app.mobile_number}</p>
          <p><span className="opacity-65">Email:</span> {app.email || '—'}</p>
          <p><span className="opacity-65">DOB:</span> {app.date_of_birth ? formatDateIN(app.date_of_birth) : '—'} (Age: {app.calculated_age ?? '—'}{app.is_minor ? ', Minor' : ''})</p>
          <p><span className="opacity-65">Address:</span> {[app.address_line, app.city, app.state, app.pin_code].filter(Boolean).join(', ') || '—'}</p>
          {app.is_minor && (
            <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
              <p className="font-semibold">Guardian (DPDP Minor Record):</p>
              <p>{app.guardian_name} ({app.guardian_relationship}) · {app.guardian_mobile}</p>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6 space-y-2 text-sm">
          <h2 className="font-display text-base font-bold mb-2">Courses &amp; Server Fee Summary</h2>
          <p><span className="opacity-65">Courses:</span> {courses.map((c: { name: string }) => c.name).join(', ') || '—'}</p>
          <p><span className="opacity-65">Level / Mode:</span> {app.course_level} · {app.learning_mode} · {app.class_format}</p>
          <p className="tabular-nums"><span className="opacity-65">Total Payable:</span> <strong>{formatINR(app.total_payable_amount, true)}</strong></p>
          <p className="tabular-nums"><span className="opacity-65">Remaining Balance:</span> {formatINR(app.remaining_balance_amount, true)}</p>
        </div>

        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6 text-sm">
          <h2 className="font-display text-base font-bold mb-3">Documents ({docs?.length ?? 0})</h2>
          {(docs ?? []).length > 0 ? (
            <ul className="space-y-2 text-xs">
              {(docs ?? []).map((d) => (
                <li key={d.id} className="flex justify-between rounded-lg border border-current/10 p-2.5">
                  <span>{d.file_name} ({d.document_type})</span>
                  <span className="capitalize font-semibold text-bw-primary">{d.verification_status}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs opacity-65">No documents attached.</p>
          )}
        </div>

        <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6 text-sm">
          <h2 className="font-display text-base font-bold mb-3">DPDP Consents ({consents?.length ?? 0})</h2>
          <ul className="space-y-1.5 text-xs">
            {(consents ?? []).map((c) => (
              <li key={c.id} className="flex justify-between">
                <span className="capitalize">{c.consent_type.replace(/_/g, ' ')}</span>
                <span className={c.is_granted ? 'text-emerald-500 font-semibold' : 'opacity-60'}>
                  {c.is_granted ? 'Granted' : 'Declined'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Immutable Status History */}
      <div className="rounded-2xl border border-current/10 bg-[var(--surface-card)] p-6">
        <h2 className="font-display text-base font-bold mb-3">Immutable Status History</h2>
        <ol className="space-y-2 text-xs">
          {(history ?? []).map((h) => (
            <li key={h.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-current/10 p-3">
              <span>
                <strong>{h.from_status || 'START'}</strong> → <strong className="text-bw-primary">{h.to_status}</strong>
                {h.reason && <span className="opacity-75"> · {h.reason}</span>}
              </span>
              <span className="opacity-60 tabular-nums">
                {formatDateIN(h.changed_at)} {formatTimeIST(h.changed_at)}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
