import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { classSessionCreateSchema } from '@/lib/validation/academy';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', data: [] }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const { data, error } = await supabase
    .from('class_sessions')
    .select('*,batches(name,batch_code),faculty(full_name),classrooms(name)')
    .order('start_at', { ascending: true })
    .limit(100);

  if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Failed to load sessions.' }, { status: 500 });
  return NextResponse.json({ ok: true, data: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = classSessionCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
  if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

  const { data, error } = await supabase
    .from('class_sessions')
    .insert({
      organization_id: org.id,
      batch_id: parsed.data.batch_id,
      faculty_id: parsed.data.faculty_id || null,
      classroom_id: parsed.data.classroom_id || null,
      start_at: parsed.data.start_at,
      end_at: parsed.data.end_at,
      session_type: parsed.data.session_type,
      notes: parsed.data.notes || null,
      status: 'scheduled',
    })
    .select('*')
    .single();

  if (error) {
    // PostgreSQL GiST exclusion_violation (23P01)
    if (error.code === '23P01') {
      return NextResponse.json(
        {
          code: 'SCHEDULE_CONFLICT',
          message: 'Scheduling conflict detected: the assigned faculty or classroom is already booked during this time slot.',
        },
        { status: 409 }
      );
    }
    return NextResponse.json({ code: 'DB_ERROR', message: 'Could not schedule class session.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, session: data }, { status: 201 });
}
