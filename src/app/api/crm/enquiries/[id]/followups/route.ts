import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { crmFollowupSchema } from '@/lib/validation/crm';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = crmFollowupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('enquiry_followups')
    .insert({
      enquiry_id: id,
      channel: parsed.data.channel,
      summary: parsed.data.summary,
      outcome: parsed.data.outcome || null,
      next_followup_at: parsed.data.next_followup_at || null,
      logged_by: user.id,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Failed to log follow-up.' }, { status: 500 });

  if (parsed.data.next_followup_at) {
    await supabase
      .from('enquiries')
      .update({ next_followup_at: parsed.data.next_followup_at })
      .eq('id', id);
  }

  return NextResponse.json({ ok: true, followup: data }, { status: 201 });
}
