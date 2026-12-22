import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { attendanceCorrectionSchema } from '@/lib/validation/academy';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = attendanceCorrectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: existing } = await supabase
    .from('attendance')
    .select('id,organization_id,status')
    .eq('id', parsed.data.attendance_id)
    .maybeSingle();

  if (!existing) return NextResponse.json({ code: 'NOT_FOUND', message: 'Attendance row not found.' }, { status: 404 });

  const { error: updErr } = await supabase
    .from('attendance')
    .update({ status: parsed.data.new_status })
    .eq('id', existing.id);

  if (updErr) return NextResponse.json({ code: 'FORBIDDEN', message: 'Not authorized to correct attendance.' }, { status: 403 });

  await supabase.from('attendance_corrections').insert({
    attendance_id: existing.id,
    old_status: existing.status,
    new_status: parsed.data.new_status,
    reason: parsed.data.reason,
    corrected_by: user.id,
  });

  await supabase.from('audit_logs').insert({
    organization_id: existing.organization_id,
    actor_id: user.id,
    action: 'attendance.corrected',
    entity_type: 'attendance',
    entity_id: existing.id,
    summary: `Attendance corrected ${existing.status} -> ${parsed.data.new_status}`,
    changes_json: { old_status: existing.status, new_status: parsed.data.new_status, reason: parsed.data.reason },
  });

  return NextResponse.json({ ok: true, old_status: existing.status, new_status: parsed.data.new_status });
}
