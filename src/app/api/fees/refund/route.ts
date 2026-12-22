import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { refundCreateSchema } from '@/lib/validation/fees';
import { computeOutstandingBalance } from '@/lib/fees/ledger';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = refundCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: payment } = await supabase
    .from('payments')
    .select('*')
    .eq('id', parsed.data.payment_id)
    .maybeSingle();

  if (!payment) return NextResponse.json({ code: 'NOT_FOUND', message: 'Payment not found.' }, { status: 404 });

  if (parsed.data.amount > Number(payment.amount)) {
    return NextResponse.json({ code: 'EXCESS_REFUND', message: 'Refund amount cannot exceed original payment.' }, { status: 400 });
  }

  // Record linked refund (NEVER deletes or edits original payment amount!)
  const { data: refund, error: refErr } = await supabase
    .from('refunds')
    .insert({
      organization_id: payment.organization_id,
      payment_id: payment.id,
      fee_plan_id: payment.fee_plan_id,
      amount: parsed.data.amount,
      reason: parsed.data.reason,
      refund_mode: parsed.data.refund_mode,
      status: 'approved',
      approved_by: user.id,
    })
    .select('*')
    .single();

  if (refErr) {
    return NextResponse.json({ code: 'FORBIDDEN', message: 'Not authorized to approve refunds.' }, { status: 403 });
  }

  const newStatus = parsed.data.amount >= Number(payment.amount) ? 'refunded' : 'partially_refunded';
  await supabase.from('payments').update({ status: newStatus }).eq('id', payment.id);

  if (payment.fee_plan_id) {
    const { data: plan } = await supabase
      .from('student_fee_plans')
      .select('total_payable,amount_received,refund_amount')
      .eq('id', payment.fee_plan_id)
      .maybeSingle();

    if (plan) {
      const updatedRefund = Number(plan.refund_amount) + parsed.data.amount;
      const updatedOutstanding = computeOutstandingBalance({
        totalPayable: Number(plan.total_payable),
        totalReceived: Number(plan.amount_received),
        totalRefunded: updatedRefund,
      });
      await supabase
        .from('student_fee_plans')
        .update({
          refund_amount: updatedRefund,
          outstanding_balance: updatedOutstanding,
          status: updatedOutstanding > 0 ? 'active' : 'settled',
        })
        .eq('id', payment.fee_plan_id);
    }
  }

  await supabase.from('audit_logs').insert({
    organization_id: payment.organization_id,
    actor_id: user.id,
    action: 'payment.refunded',
    entity_type: 'refunds',
    entity_id: refund.id,
    summary: `Refunded INR ${parsed.data.amount} against payment ${payment.id}`,
    changes_json: { reason: parsed.data.reason, payment_status: newStatus },
  });

  return NextResponse.json({ ok: true, refund, payment_status: newStatus }, { status: 201 });
}
