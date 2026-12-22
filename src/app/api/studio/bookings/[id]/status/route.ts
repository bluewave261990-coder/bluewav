import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { bookingStatusSchema } from '@/lib/validation/studio';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = bookingStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: existing } = await supabase.from('studio_bookings').select('id,status').eq('id', id).maybeSingle();
  if (!existing) return NextResponse.json({ code: 'NOT_FOUND' }, { status: 404 });

  const holdExpires =
    parsed.data.to_status === 'payment_pending'
      ? new Date(Date.now() + 30 * 60 * 1000).toISOString()
      : null;

  const { error } = await supabase
    .from('studio_bookings')
    .update({ status: parsed.data.to_status, hold_expires_at: holdExpires })
    .eq('id', id);

  if (error) {
    if (error.code === '23P01') {
      return NextResponse.json(
        { code: 'SLOT_CONFLICT', message: 'Cannot confirm/hold: room or sound engineer overlaps another active booking.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
  }

  await supabase.from('booking_status_history').insert({
    booking_id: id,
    from_status: existing.status,
    to_status: parsed.data.to_status,
    reason: parsed.data.reason || null,
    changed_by: user.id,
  });

  return NextResponse.json({ ok: true, status: parsed.data.to_status });
}
