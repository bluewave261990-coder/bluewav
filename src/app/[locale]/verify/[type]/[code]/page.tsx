import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { BlueWavesLogo } from '@/components/brand/BlueWavesLogo';
import { formatDateIN } from '@/lib/format';
import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';

export const metadata = {
  title: 'Credential Verification',
  robots: { index: false, follow: false },
};

export default async function VerifyCredentialPage({
  params,
}: {
  params: Promise<{ type: string; code: string }>;
}) {
  const { type, code } = await params;

  let record: {
    status: string;
    number: string;
    holder_name: string;
    title: string;
    date_label: string;
    date_value: string | null;
  } | null = null;

  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const admin = createSupabaseAdminClient();
      if (type === 'certificate') {
        // Strictly minimal safe projection — NO phone, email, DOB, address, or marks!
        const { data } = await admin
          .from('certificates')
          .select('certificate_number,holder_name,title,issue_date,status')
          .eq('verification_code', code.toUpperCase())
          .maybeSingle();
        if (data) {
          record = {
            status: data.status,
            number: data.certificate_number,
            holder_name: data.holder_name,
            title: data.title,
            date_label: 'Issue Date',
            date_value: data.issue_date,
          };
        }
      } else if (type === 'id-card') {
        const { data } = await admin
          .from('student_id_cards')
          .select('student_id_code,holder_name,course_label,valid_until,status')
          .eq('verification_code', code.toUpperCase())
          .maybeSingle();
        if (data) {
          record = {
            status: data.status,
            number: data.student_id_code,
            holder_name: data.holder_name,
            title: data.course_label || 'Music Academy Student',
            date_label: 'Valid Until',
            date_value: data.valid_until,
          };
        }
      }
    } catch {
      record = null;
    }
  }

  const isValid = record?.status === 'valid';

  return (
    <main className="bw-glow mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 py-16">
      <BlueWavesLogo className="mb-8" />
      <div className="bw-card w-full rounded-3xl p-8 text-center">
        {record ? (
          <>
            <div
              className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
                isValid ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'
              }`}
            >
              {isValid ? <CheckCircle2 className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
            </div>
            <p className={`text-xs font-bold uppercase tracking-widest ${isValid ? 'text-emerald-400' : 'text-red-400'}`}>
              {isValid ? '✓ VERIFIED CREDENTIAL' : `✕ ${record.status.toUpperCase()}`}
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold text-white">{record.holder_name}</h1>
            <p className="mt-1 text-sm text-bw-cyan">{record.title}</p>
            <div className="mt-6 space-y-2 rounded-xl border border-white/10 bg-bw-midnight/60 p-4 text-xs text-left">
              <p className="flex justify-between"><span className="text-bw-muted">Credential No.</span><span className="font-mono text-white">{record.number}</span></p>
              <p className="flex justify-between"><span className="text-bw-muted">{record.date_label}</span><span className="tabular-nums text-white">{formatDateIN(record.date_value)}</span></p>
              <p className="flex justify-between"><span className="text-bw-muted">Issuer</span><span className="text-white">Blue Waves Music Studio</span></p>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h1 className="font-display text-xl font-bold text-white">Credential Not Found</h1>
            <p className="mt-2 font-mono text-xs text-bw-cyan">{type} · {code}</p>
            <p className="mt-4 text-xs leading-relaxed text-bw-muted">
              No matching issued record was found. This public page intentionally exposes only
              minimal verification details (name, credential number, title, issue/validity date, and status).
            </p>
          </>
        )}
      </div>
    </main>
  );
}
