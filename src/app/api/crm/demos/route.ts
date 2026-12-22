import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { demoBookingSchema } from '@/lib/validation/crm';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = demoBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    if (parsed.data.website_hp) return NextResponse.json({ ok: true }, { status: 201 });

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        {
          code: 'BACKEND_NOT_CONFIGURED',
          message: 'Database not configured yet. Add Supabase credentials in .env.local.',
        },
        { status: 503 }
      );
    }

    const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
    if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

    const { data, error } = await supabase
      .from('demo_bookings')
      .insert({
        organization_id: org.id,
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
        email: parsed.data.email || null,
        course_slug: parsed.data.course_slug || null,
        course_name: parsed.data.course_name,
        preferred_date: parsed.data.preferred_date || null,
        preferred_slot: parsed.data.preferred_slot || null,
        learning_mode: parsed.data.learning_mode,
        notes: parsed.data.notes || null,
        consent_given: parsed.data.consent_given,
        status: 'requested',
      })
      .select('id,status,created_at')
      .single();

    if (error) return NextResponse.json({ code: 'DB_ERROR', message: 'Failed to submit demo request.' }, { status: 500 });

    return NextResponse.json({ ok: true, demo: data }, { status: 201 });
  } catch {
    return NextResponse.json({ code: 'BAD_REQUEST', message: 'Invalid JSON payload.' }, { status: 400 });
  }
}
