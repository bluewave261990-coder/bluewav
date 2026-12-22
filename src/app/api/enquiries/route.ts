import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { enquirySchema } from '@/lib/validation/contact';

export async function POST(request: Request) {
  const correlationId = crypto.randomUUID().slice(0, 8);

  try {
    const body = await request.json();
    const parsed = enquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: 'Please review the highlighted fields and try again.',
          fieldErrors: parsed.error.flatten().fieldErrors,
          correlationId,
        },
        { status: 400 }
      );
    }

    // Silent honeypot discard for automated bots
    if (parsed.data.website_hp) {
      return NextResponse.json({ ok: true, id: null, status: 'received' }, { status: 201 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          code: 'BACKEND_NOT_CONFIGURED',
          message:
            'The database connection is not configured yet. Please add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.',
          correlationId,
        },
        { status: 503 }
      );
    }

    const { data: org } = await supabase
      .from('organizations')
      .select('id')
      .limit(1)
      .maybeSingle();

    const { data, error } = await supabase
      .from('contact_enquiries')
      .insert({
        organization_id: org?.id ?? null,
        enquiry_type: parsed.data.enquiry_type,
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        interested_in: parsed.data.interested_in || null,
        preferred_timing: parsed.data.preferred_timing || null,
        message: parsed.data.message || null,
        source: parsed.data.source,
        consent_given: parsed.data.consent_given,
        status: 'new',
      })
      .select('id, status, created_at')
      .single();

    if (error) {
      console.error('[enquiries.POST]', { correlationId, code: error.code });
      return NextResponse.json(
        {
          code: 'PERSISTENCE_ERROR',
          message: 'Could not save your enquiry right now. Please try again shortly.',
          correlationId,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, enquiry: data }, { status: 201 });
  } catch {
    return NextResponse.json(
      {
        code: 'BAD_REQUEST',
        message: 'Invalid request payload.',
        correlationId,
      },
      { status: 400 }
    );
  }
}
