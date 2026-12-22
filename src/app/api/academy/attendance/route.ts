import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { attendanceMarkBatchSchema } from '@/lib/validation/academy';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = attendanceMarkBatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
  if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

  const rows = parsed.data.records.map((r) => ({
    organization_id: org.id,
    session_id: parsed.data.session_id,
    batch_id: parsed.data.batch_id,
    student_id: r.student_id,
    status: r.status,
    remarks: r.remarks || null,
    client_mutation_id: r.client_mutation_id || null,
    marked_by: user.id,
  }));

  // Upsert per (session_id, student_id); client_mutation_id guards offline retry duplicates
  const { data, error } = await supabase
    .from('attendance')
    .upsert(rows, { onConflict: 'session_id,student_id' })
    .select('id,student_id,status');

  if (error) {
    return NextResponse.json(
      { code: 'ATTENDANCE_ERROR', message: 'You may not be authorized to mark attendance for this batch.' },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true, savedCount: data?.length ?? 0, records: data });
}
