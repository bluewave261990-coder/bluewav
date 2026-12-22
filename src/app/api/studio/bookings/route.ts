import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { studioBookingRequestSchema } from '@/lib/validation/studio';
import { calculateStudioSessionPrice } from '@/lib/studio/workflow';
import { generateReadableCode } from '@/lib/admissions/workflow';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', data: [] }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const { data, error } = await supabase
    .from('studio_bookings')
    .select('*,studio_rooms(name_en)')
    .order('start_at', { ascending: false })
    .limit(100);

  if (error) return NextResponse.json({ code: 'DB_ERROR' }, { status: 500 });
  return NextResponse.json({ ok: true, data: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const body = await request.json();
  const parsed = studioBookingRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: room } = await supabase
    .from('studio_rooms')
    .select('id,organization_id,hourly_rate,half_day_rate,full_day_rate')
    .eq('id', parsed.data.room_id)
    .maybeSingle();

  if (!room) return NextResponse.json({ code: 'NOT_FOUND', message: 'Studio room not found.' }, { status: 404 });

  const hours = (new Date(parsed.data.end_at).getTime() - new Date(parsed.data.start_at).getTime()) / 3600000;
  const price = calculateStudioSessionPrice({
    hours,
    hourlyRate: Number(room.hourly_rate ?? 0),
    halfDayRate: room.half_day_rate ? Number(room.half_day_rate) : null,
    fullDayRate: room.full_day_rate ? Number(room.full_day_rate) : null,
    engineerRequired: parsed.data.engineer_required,
  });

  const { data, error } = await supabase
    .from('studio_bookings')
    .insert({
      organization_id: room.organization_id,
      booking_code: generateReadableCode('BK'),
      room_id: room.id,
      client_name: parsed.data.client_name,
      mobile_number: parsed.data.mobile_number,
      email: parsed.data.email || null,
      service_type: parsed.data.service_type,
      start_at: parsed.data.start_at,
      end_at: parsed.data.end_at,
      artist_count: parsed.data.artist_count,
      project_description: parsed.data.project_description || null,
      equipment_requirements: parsed.data.equipment_requirements || null,
      engineer_required: parsed.data.engineer_required,
      special_instructions: parsed.data.special_instructions || null,
      estimated_price: price.totalEstimate,
      status: 'requested',
    })
    .select('*')
    .single();

  if (error) {
    if (error.code === '23P01') {
      return NextResponse.json(
        { code: 'ROOM_UNAVAILABLE', message: 'This studio room is already booked or held during the selected time.' },
        { status: 409 }
      );
    }
    return NextResponse.json({ code: 'DB_ERROR', message: 'Could not submit booking request.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, booking: data, estimate: price }, { status: 201 });
}
