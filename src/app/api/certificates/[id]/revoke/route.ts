import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { certificateRevokeSchema } from '@/lib/validation/lms';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = certificateRevokeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('certificates')
    .update({ status: 'revoked', revocation_reason: parsed.data.reason })
    .eq('id', id)
    .select('id,organization_id,certificate_number,status')
    .single();

  if (error || !data) return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404 });

  await supabase.from('audit_logs').insert({
    organization_id: data.organization_id,
    actor_id: user.id,
    action: 'certificate.revoked',
    entity_type: 'certificates',
    entity_id: data.id,
    summary: `Revoked ${data.certificate_number}: ${parsed.data.reason}`,
  });

  return NextResponse.json({ ok: true, certificate: data });
}
