import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { certificateIssueSchema } from '@/lib/validation/lms';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = certificateIssueSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
  if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

  const yearKey = String(new Date().getFullYear());
  const admin = createSupabaseAdminClient();
  const { data: seq } = await admin
    .from('document_sequences')
    .select('id,last_number,prefix,padding')
    .eq('organization_id', org.id)
    .eq('doc_type', 'certificate')
    .eq('period_key', yearKey)
    .maybeSingle();

  const nextNum = (seq?.last_number ?? 0) + 1;
  const prefix = seq?.prefix ?? 'BW-CERT';
  const padding = seq?.padding ?? 4;

  if (seq) {
    await admin.from('document_sequences').update({ last_number: nextNum }).eq('id', seq.id);
  } else {
    await admin.from('document_sequences').insert({
      organization_id: org.id,
      doc_type: 'certificate',
      period_key: yearKey,
      prefix,
      last_number: nextNum,
      padding,
    });
  }

  const certNumber = `${prefix}-${yearKey}-${String(nextNum).padStart(padding, '0')}`;
  const verificationCode = crypto.randomBytes(8).toString('hex').toUpperCase();

  const { data, error } = await supabase
    .from('certificates')
    .insert({
      organization_id: org.id,
      student_id: parsed.data.student_id || null,
      course_id: parsed.data.course_id || null,
      certificate_number: certNumber,
      verification_code: verificationCode,
      certificate_type: parsed.data.certificate_type,
      holder_name: parsed.data.holder_name,
      title: parsed.data.title,
      status: 'valid',
      issued_by: user.id,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'FORBIDDEN', message: 'Not authorized to issue certificates.' }, { status: 403 });

  await supabase.from('audit_logs').insert({
    organization_id: org.id,
    actor_id: user.id,
    action: 'certificate.issued',
    entity_type: 'certificates',
    entity_id: data.id,
    summary: `Issued certificate ${certNumber} to ${parsed.data.holder_name}`,
  });

  return NextResponse.json({ ok: true, certificate: data }, { status: 201 });
}
