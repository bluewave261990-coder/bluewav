import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { lessonProgressSchema } from '@/lib/validation/lms';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = lessonProgressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('lesson_progress')
    .upsert(
      {
        student_id: parsed.data.student_id,
        material_id: parsed.data.material_id,
        is_completed: parsed.data.is_completed,
        completed_at: parsed.data.is_completed ? new Date().toISOString() : null,
      },
      { onConflict: 'student_id,material_id' }
    )
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'FORBIDDEN', message: 'Could not update lesson progress.' }, { status: 403 });
  return NextResponse.json({ ok: true, progress: data });
}
