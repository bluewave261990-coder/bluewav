import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { examResultEntrySchema } from '@/lib/validation/lms';
import { calculateExamResult } from '@/lib/lms/grading';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = examResultEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: exam } = await supabase
    .from('examinations')
    .select('id,max_marks,passing_marks')
    .eq('id', parsed.data.examination_id)
    .maybeSingle();

  if (!exam) return NextResponse.json({ code: 'NOT_FOUND', message: 'Examination not found.' }, { status: 404 });

  // Server-computed percentage, grade & pass/fail
  const graded = calculateExamResult(
    parsed.data.marks_obtained,
    Number(exam.max_marks),
    Number(exam.passing_marks)
  );

  const { data, error } = await supabase
    .from('examination_results')
    .upsert(
      {
        examination_id: exam.id,
        student_id: parsed.data.student_id,
        marks_obtained: parsed.data.marks_obtained,
        percentage: graded.percentage,
        grade: graded.grade,
        passed: graded.passed,
        is_retest: parsed.data.is_retest,
        faculty_comments: parsed.data.faculty_comments || null,
        improvement_suggestions: parsed.data.improvement_suggestions || null,
        is_published: parsed.data.is_published,
        recorded_by: user.id,
      },
      { onConflict: 'examination_id,student_id,is_retest' }
    )
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'FORBIDDEN', message: 'Not authorized to record exam marks.' }, { status: 403 });
  return NextResponse.json({ ok: true, result: data, graded }, { status: 201 });
}
