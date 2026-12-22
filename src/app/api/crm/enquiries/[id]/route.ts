import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { crmEnquiryPatchSchema } from '@/lib/validation/crm';

export async function PATCH(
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
  const parsed = crmEnquiryPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('enquiries')
    .update(parsed.data)
    .eq('id', id)
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'UPDATE_ERROR', message: 'Could not update enquiry.' }, { status: 500 });

  return NextResponse.json({ ok: true, enquiry: data });
}
