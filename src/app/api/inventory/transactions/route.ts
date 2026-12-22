import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const txSchema = z.object({
  equipment_id: z.string().uuid(),
  tx_type: z.enum(['out', 'in', 'adjustment']),
  issued_to_name: z.string().trim().max(120).optional(),
  condition_note: z.string().trim().max(300).optional(),
  expected_return_date: z.string().optional(),
});

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const parsed = txSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: tx, error } = await supabase
    .from('equipment_transactions')
    .insert({
      equipment_id: parsed.data.equipment_id,
      tx_type: parsed.data.tx_type,
      issued_to_name: parsed.data.issued_to_name || null,
      condition_note: parsed.data.condition_note || null,
      expected_return_date: parsed.data.expected_return_date || null,
      recorded_by: user.id,
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });

  const nextStatus =
    parsed.data.tx_type === 'out'
      ? 'issued'
      : parsed.data.tx_type === 'in'
      ? 'available'
      : undefined;

  if (nextStatus) {
    await supabase
      .from('equipment')
      .update({ availability_status: nextStatus })
      .eq('id', parsed.data.equipment_id);
  }

  return NextResponse.json({ ok: true, transaction: tx }, { status: 201 });
}
