import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { offlinePaymentSchema } from '@/lib/validation/fees';
import { allocatePaymentToInstallments, computeOutstandingBalance } from '@/lib/fees/ledger';
import { getIndianFinancialYearKey } from '@/lib/format';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = offlinePaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const { data: plan } = await supabase
    .from('student_fee_plans')
    .select('*,students(full_name)')
    .eq('id', parsed.data.fee_plan_id)
    .maybeSingle();

  if (!plan) return NextResponse.json({ code: 'NOT_FOUND', message: 'Fee plan not found.' }, { status: 404 });

  const { data: payment, error: payErr } = await supabase
    .from('payments')
    .insert({
      organization_id: plan.organization_id,
      student_id: plan.student_id,
      fee_plan_id: plan.id,
      amount: parsed.data.amount,
      payment_mode: parsed.data.payment_mode,
      reference_number: parsed.data.reference_number || null,
      notes: parsed.data.notes || null,
      status: 'finalized',
      recorded_by: user.id,
    })
    .select('*')
    .single();

  if (payErr || !payment) {
    return NextResponse.json({ code: 'PAYMENT_ERROR', message: 'Could not record payment (check permissions).' }, { status: 403 });
  }

  // FIFO installment allocation
  const { data: openInst } = await supabase
    .from('fee_installments')
    .select('id,due_date,amount_due,amount_paid')
    .eq('fee_plan_id', plan.id)
    .in('status', ['pending', 'partial', 'overdue']);

  const allocation = allocatePaymentToInstallments(parsed.data.amount, (openInst ?? []) as Array<{ id: string; due_date: string; amount_due: number; amount_paid: number }>);

  for (const a of allocation.allocations) {
    await supabase.from('payment_allocations').insert({
      payment_id: payment.id,
      installment_id: a.installment_id,
      allocated_amount: a.allocated_amount,
    });
    await supabase
      .from('fee_installments')
      .update({ amount_paid: a.new_amount_paid, status: a.new_status })
      .eq('id', a.installment_id);
  }

  const newReceived = Number(plan.amount_received) + parsed.data.amount;
  const newOutstanding = computeOutstandingBalance({
    totalPayable: Number(plan.total_payable),
    totalReceived: newReceived,
    totalRefunded: Number(plan.refund_amount),
  });

  await supabase
    .from('student_fee_plans')
    .update({
      amount_received: newReceived,
      advance_credit: Number(plan.advance_credit) + allocation.unallocated_advance,
      outstanding_balance: newOutstanding,
      status: newOutstanding === 0 ? 'settled' : 'active',
    })
    .eq('id', plan.id);

  // Atomic unique receipt number BW-REC-2627-0001
  const fyKey = getIndianFinancialYearKey();
  const admin = createSupabaseAdminClient();
  const { data: seq } = await admin
    .from('document_sequences')
    .select('id,last_number,prefix,padding')
    .eq('organization_id', plan.organization_id)
    .eq('doc_type', 'receipt')
    .eq('period_key', fyKey)
    .maybeSingle();

  const nextNum = (seq?.last_number ?? 0) + 1;
  const prefix = seq?.prefix ?? 'BW-REC';
  const padding = seq?.padding ?? 4;

  if (seq) {
    await admin.from('document_sequences').update({ last_number: nextNum }).eq('id', seq.id);
  } else {
    await admin.from('document_sequences').insert({
      organization_id: plan.organization_id,
      doc_type: 'receipt',
      period_key: fyKey,
      prefix,
      last_number: nextNum,
      padding,
    });
  }

  const receiptNumber = `${prefix}-${fyKey}-${String(nextNum).padStart(padding, '0')}`;
  const studentObj = Array.isArray(plan.students) ? plan.students[0] : plan.students;

  const { data: receipt } = await supabase
    .from('receipts')
    .insert({
      organization_id: plan.organization_id,
      payment_id: payment.id,
      receipt_number: receiptNumber,
      issued_to_name: studentObj?.full_name || 'Student',
      amount: parsed.data.amount,
      payment_mode: parsed.data.payment_mode,
      issued_by: user.id,
    })
    .select('*')
    .single();

  await supabase.from('audit_logs').insert({
    organization_id: plan.organization_id,
    actor_id: user.id,
    action: 'payment.collected',
    entity_type: 'payments',
    entity_id: payment.id,
    summary: `Collected INR ${parsed.data.amount} via ${parsed.data.payment_mode} (${receiptNumber})`,
    changes_json: { receipt_number: receiptNumber, outstanding_after: newOutstanding },
  });

  return NextResponse.json({ ok: true, payment, receipt, outstanding_balance: newOutstanding }, { status: 201 });
}
