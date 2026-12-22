import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { batchCreateSchema } from '@/lib/validation/academy';
import { generateReadableCode } from '@/lib/admissions/workflow';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', data: [] }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const { data, error } = await supabase
    .from('batches')
    .select('*,courses(name_en),faculty(full_name),classrooms(name)')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Failed to load batches.' }, { status: 500 });
  return NextResponse.json({ ok: true, data: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = batchCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
  if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

  const { data, error } = await supabase
    .from('batches')
    .insert({
      organization_id: org.id,
      batch_code: generateReadableCode('BAT'),
      name: parsed.data.name,
      course_id: parsed.data.course_id,
      faculty_id: parsed.data.faculty_id || null,
      classroom_id: parsed.data.classroom_id || null,
      start_date: parsed.data.start_date || null,
      end_date: parsed.data.end_date || null,
      class_days: parsed.data.class_days,
      start_time: parsed.data.start_time || null,
      end_time: parsed.data.end_time || null,
      max_capacity: parsed.data.max_capacity,
      status: 'active',
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Failed to create batch.' }, { status: 500 });
  return NextResponse.json({ ok: true, batch: data }, { status: 201 });
}
