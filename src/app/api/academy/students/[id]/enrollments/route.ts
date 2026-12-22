import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { enrollmentCreateSchema } from '@/lib/validation/academy';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: studentId } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = enrollmentCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  // Snapshot agreed fee & version from course at enrollment time
  const { data: course } = await supabase
    .from('courses')
    .select('id,organization_id,admission_fee,monthly_fee,full_course_fee')
    .eq('id', parsed.data.course_id)
    .maybeSingle();

  if (!course) return NextResponse.json({ code: 'NOT_FOUND', message: 'Course not found.' }, { status: 404 });

  const { data, error } = await supabase
    .from('enrollments')
    .insert({
      organization_id: course.organization_id,
      student_id: studentId,
      course_id: course.id,
      course_version_id: parsed.data.course_version_id || null,
      course_level: parsed.data.course_level,
      learning_mode: parsed.data.learning_mode,
      class_format: parsed.data.class_format,
      agreed_admission_fee: Number(course.admission_fee ?? 0),
      agreed_monthly_fee: Number(course.monthly_fee ?? 0),
      agreed_full_fee: Number(course.full_course_fee ?? 0),
      status: 'active',
      created_by: user.id,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Could not enroll student in course.' }, { status: 500 });

  return NextResponse.json({ ok: true, enrollment: data }, { status: 201 });
}
