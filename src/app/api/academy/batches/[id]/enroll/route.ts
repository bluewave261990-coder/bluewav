import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { batchEnrollSchema } from '@/lib/validation/academy';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: batchId } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = batchEnrollSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('batch_students')
    .insert({
      batch_id: batchId,
      student_id: parsed.data.student_id,
      enrollment_id: parsed.data.enrollment_id || null,
      status: 'active',
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23514') {
      return NextResponse.json(
        { code: 'BATCH_FULL', message: 'Batch maximum capacity has been reached.' },
        { status: 409 }
      );
    }
    if (error.code === '23505') {
      return NextResponse.json(
        { code: 'ALREADY_ENROLLED', message: 'Student is already assigned to this batch.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ code: 'DB_ERROR', message: 'Could not assign student to batch.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, assignment: data }, { status: 201 });
}
