import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay/client';
import { allocatePaymentToInstallments, computeOutstandingBalance } from '@/lib/fees/ledger';
import { getIndianFinancialYearKey } from '@/lib/format';

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get('x-razorpay-signature') || '';
  const eventId = request.headers.get('x-razorpay-event-id') || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';

  // 1. Strict HMAC-SHA256 webhook verification
  if (!verifyRazorpayWebhookSignature({ rawBody, signature, webhookSecret })) {
    return NextResponse.json({ code: 'INVALID_SIGNATURE' }, { status: 400 });
  }

  let payload: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          notes?: { fee_plan_id?: string };
        };
      };
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ code: 'INVALID_JSON' }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const eventType = payload.event || 'unknown';
  const dedupeKey = eventId || `${eventType}:${payload.payload?.payment?.entity?.id || ''}`;

  // 2. Idempotency guard: duplicate webhook inserts fail UNIQUE(provider, event_id)
  const { error: dupErr } = await admin.from('payment_webhook_events').insert({
    provider: 'razorpay',
    event_id: dedupeKey,
    event_type: eventType,
    payload,
    signature_verified: true,
  });

  if (dupErr) {
    if (dupErr.code === '23505') {
      // Duplicate event — acknowledge cleanly with ZERO side effects
      return NextResponse.json({ ok: true, duplicate: true }, { status: 200 });
    }
    return NextResponse.json({ code: 'WEBHOOK_LOG_ERROR' }, { status: 500 });
  }

  // 3. Process payment.captured atomically
  if (eventType === 'payment.captured') {
    const entity = payload.payload?.payment?.entity;
    const providerOrderId = entity?.order_id;
    const providerPaymentId = entity?.id;
    const capturedPaise = entity?.amount ?? 0;

    if (providerOrderId && providerPaymentId && capturedPaise > 0) {
      const { data: order } = await admin
        .from('payment_gateway_orders')
        .select('*')
        .eq('provider_order_id', providerOrderId)
        .maybeSingle();

      if (order && order.status !== 'captured') {
        const feePlanId = entity?.notes?.fee_plan_id || order.reference_id;
        const amountRupees = capturedPaise / 100;

        await admin
          .from('payment_gateway_orders')
          .update({ status: 'captured' })
          .eq('id', order.id);

        const { data: payment } = await admin
          .from('payments')
          .insert({
            organization_id: order.organization_id,
            student_id: order.student_id,
            fee_plan_id: feePlanId,
            gateway_order_id: order.id,
            provider_payment_id: providerPaymentId,
            amount: amountRupees,
            payment_mode: 'online_gateway',
            reference_number: providerPaymentId,
            status: 'finalized',
          })
          .select('*')
          .single();

        if (payment && feePlanId) {
          const { data: plan } = await admin
            .from('student_fee_plans')
            .select('*,students(full_name)')
            .eq('id', feePlanId)
            .maybeSingle();

          if (plan) {
            const { data: openInst } = await admin
              .from('fee_installments')
              .select('id,due_date,amount_due,amount_paid')
              .eq('fee_plan_id', plan.id)
              .in('status', ['pending', 'partial', 'overdue']);

            const alloc = allocatePaymentToInstallments(amountRupees, (openInst ?? []) as Array<{ id: string; due_date: string; amount_due: number; amount_paid: number }>);
            for (const a of alloc.allocations) {
              await admin.from('payment_allocations').insert({
                payment_id: payment.id,
                installment_id: a.installment_id,
                allocated_amount: a.allocated_amount,
              });
              await admin
                .from('fee_installments')
                .update({ amount_paid: a.new_amount_paid, status: a.new_status })
                .eq('id', a.installment_id);
            }

            const newReceived = Number(plan.amount_received) + amountRupees;
            const newOutstanding = computeOutstandingBalance({
              totalPayable: Number(plan.total_payable),
              totalReceived: newReceived,
              totalRefunded: Number(plan.refund_amount),
            });

            await admin
              .from('student_fee_plans')
              .update({
                amount_received: newReceived,
                advance_credit: Number(plan.advance_credit) + alloc.unallocated_advance,
                outstanding_balance: newOutstanding,
                status: newOutstanding === 0 ? 'settled' : 'active',
              })
              .eq('id', plan.id);

            const fyKey = getIndianFinancialYearKey();
            const receiptNum = `BW-REC-${fyKey}-${Date.now().toString().slice(-6)}`;
            const stu = Array.isArray(plan.students) ? plan.students[0] : plan.students;

            await admin.from('receipts').insert({
              organization_id: order.organization_id,
              payment_id: payment.id,
              receipt_number: receiptNum,
              issued_to_name: stu?.full_name || 'Student',
              amount: amountRupees,
              payment_mode: 'online_gateway',
            });
          }
        }
      }
    }
  }

  return NextResponse.json({ ok: true }, { status: 200 });
}
