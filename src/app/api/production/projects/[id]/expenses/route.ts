import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { projectExpenseSchema } from '@/lib/validation/studio';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = projectExpenseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: proj } = await supabase
    .from('production_projects')
    .select('id,actual_expenses')
    .eq('id', projectId)
    .maybeSingle();
  if (!proj) return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404 });

  const { data: expense, error } = await supabase
    .from('project_expenses')
    .insert({
      project_id: projectId,
      category: parsed.data.category,
      description: parsed.data.description,
      amount: parsed.data.amount,
      expense_date: parsed.data.expense_date || new Date().toISOString().slice(0, 10),
      recorded_by: user.id,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });

  const newActual = Number(proj.actual_expenses) + parsed.data.amount;
  await supabase
    .from('production_projects')
    .update({ actual_expenses: newActual })
    .eq('id', projectId);

  return NextResponse.json({ ok: true, expense, actual_expenses: newActual }, { status: 201 });
}
