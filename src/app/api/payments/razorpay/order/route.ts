import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { razorpayOrderRequestSchema } from '@/lib/validation/fees';
import { createRazorpayOrder } from '@/lib/razorpay/client';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = razorpayOrderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  // Strictly read due amount from DB (NEVER trust client amount!)
  const { data: plan } = await supabase
    .from('student_fee_plans')
    .select('id,organization_id,student_id,outstanding_balance')
    .eq('id', parsed.data.fee_plan_id)
    .maybeSingle();

  if (!plan) return NextResponse.json({ code: 'NOT_FOUND', message: 'Fee plan not found.' }, { status: 404 });

  let amountRupees = Number(plan.outstanding_balance);
  if (parsed.data.installment_id) {
    const { data: inst } = await supabase
      .from('fee_installments')
      .select('amount_due,amount_paid')
      .eq('id', parsed.data.installment_id)
      .eq('fee_plan_id', plan.id)
      .maybeSingle();
    if (!inst) return NextResponse.json({ code: 'NOT_FOUND', message: 'Installment not found.' }, { status: 404 });
    amountRupees = Math.max(0, Number(inst.amount_due) - Number(inst.amount_paid));
  }

  const amountPaise = Math.round(amountRupees * 100);
  if (amountPaise <= 0) {
    return NextResponse.json({ code: 'NOTHING_DUE', message: 'No outstanding balance due.' }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: existingOrder } = await admin
    .from('payment_gateway_orders')
    .select('id,provider_order_id,amount_paise,status')
    .eq('idempotency_key', parsed.data.idempotency_key)
    .maybeSingle();

  if (existingOrder) {
    return NextResponse.json({ ok: true, order: existingOrder, reused: true });
  }

  try {
    const rzpOrder = await createRazorpayOrder({
      amountPaise,
      receipt: `bw_${plan.id.slice(0, 8)}_${Date.now()}`,
      notes: {
        fee_plan_id: plan.id,
        installment_id: parsed.data.installment_id || '',
      },
    });

    const { data: saved } = await admin
      .from('payment_gateway_orders')
      .insert({
        organization_id: plan.organization_id,
        provider: 'razorpay',
        provider_order_id: rzpOrder.id,
        idempotency_key: parsed.data.idempotency_key,
        purpose: 'student_fee',
        reference_id: parsed.data.installment_id || plan.id,
        student_id: plan.student_id,
        amount_paise: amountPaise,
        currency: 'INR',
        status: 'created',
        created_by: user.id,
      })
      .select('id,provider_order_id,amount_paise,currency,status')
      .single();

    return NextResponse.json({ ok: true, order: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { code: 'GATEWAY_ERROR', message: err instanceof Error ? err.message : 'Payment gateway error.' },
      { status: 502 }
    );
  }
}
