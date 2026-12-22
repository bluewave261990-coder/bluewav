import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { crmEnquiryCreateSchema } from '@/lib/validation/crm';
import { generateReadableCode, normalizePhoneIN } from '@/lib/admissions/workflow';

export async function GET(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', data: [] }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const url = new URL(request.url);
  const status = url.searchParams.get('status');
  const source = url.searchParams.get('source');
  const q = url.searchParams.get('q')?.trim();

  let query = supabase
    .from('enquiries')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(100);

  if (status && status !== 'all') query = query.eq('pipeline_status', status);
  if (source && source !== 'all') query = query.eq('source', source);
  if (q) query = query.or(`full_name.ilike.%${q}%,phone.ilike.%${q}%,enquiry_code.ilike.%${q}%`);

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Failed to load enquiries.' }, { status: 500 });

  return NextResponse.json({ ok: true, data: data ?? [], count: count ?? 0 });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', message: 'Supabase not configured.' }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = crmEnquiryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
  if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

  const phoneNorm = normalizePhoneIN(parsed.data.phone);
  const { data: dup } = await supabase
    .from('enquiries')
    .select('id')
    .eq('phone_normalized', phoneNorm)
    .limit(1);

  const { data: created, error } = await supabase
    .from('enquiries')
    .insert({
      organization_id: org.id,
      enquiry_code: generateReadableCode('ENQ'),
      full_name: parsed.data.full_name,
      phone: parsed.data.phone,
      phone_normalized: phoneNorm,
      email: parsed.data.email || null,
      interested_in: parsed.data.interested_in || null,
      service_division: parsed.data.service_division,
      source: parsed.data.source,
      preferred_timing: parsed.data.preferred_timing || null,
      next_followup_at: parsed.data.next_followup_at || null,
      counselling_notes: parsed.data.counselling_notes || null,
      expected_joining_date: parsed.data.expected_joining_date || null,
      potential_duplicate_of: dup && dup.length > 0 ? dup[0].id : null,
      consent_given: parsed.data.consent_given,
      created_by: user.id,
    })
    .select('*')
    .single();

  if (error) {
    return NextResponse.json({ code: 'DB_ERROR', message: 'Could not save enquiry.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, enquiry: created, duplicate_flagged: Boolean(dup?.length) }, { status: 201 });
}
