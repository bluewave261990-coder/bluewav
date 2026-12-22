import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { generateReadableCode } from '@/lib/admissions/workflow';

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const { data: quote } = await supabase.from('quotations').select('*').eq('id', id).maybeSingle();
  if (!quote) return NextResponse.json({ code: 'NOT_FOUND', message: 'Quotation not found.' }, { status: 404 });
  if (quote.status !== 'approved') {
    return NextResponse.json(
      { code: 'NOT_APPROVED', message: 'Only approved quotations can be converted into production projects.' },
      { status: 409 }
    );
  }
  if (quote.converted_project_id) {
    return NextResponse.json({ code: 'ALREADY_CONVERTED', project_id: quote.converted_project_id }, { status: 409 });
  }

  const { data: project, error } = await supabase
    .from('production_projects')
    .insert({
      organization_id: quote.organization_id,
      project_code: generateReadableCode('BW-PRJ'),
      quotation_id: quote.id,
      client_id: quote.client_id,
      name: quote.project_title,
      category: quote.category,
      quotation_amount: quote.total_amount,
      remaining_balance: quote.total_amount,
      max_revisions: quote.max_revisions,
      stage: 'advance_payment',
    })
    .select('*')
    .single();

  if (error || !project) {
    return NextResponse.json({ code: 'CONVERT_ERROR', message: 'Could not convert quotation.' }, { status: 500 });
  }

  await supabase
    .from('quotations')
    .update({ status: 'converted', converted_project_id: project.id })
    .eq('id', quote.id);

  return NextResponse.json({ ok: true, project }, { status: 201 });
}
