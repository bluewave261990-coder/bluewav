import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { feePlanCreateSchema } from '@/lib/validation/fees';
import { calculateAdmissionFees } from '@/lib/admissions/workflow';
import { generateInstallmentSchedule } from '@/lib/fees/ledger';

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED' }, { status: 503 });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json();
  const parsed = feePlanCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors }, { status: 400 });
  }

  const d = parsed.data;
  const calc = calculateAdmissionFees({
    courseFees: [d.original_amount],
    admissionFee: d.additional_charges,
    discount: d.discount_amount,
    scholarship: d.scholarship_amount,
    gstPercent: d.tax_percent,
    installmentPreference: d.installment_plan_type,
  });

  const { data: org } = await supabase.from('organizations').select('id').limit(1).maybeSingle();
  if (!org) return NextResponse.json({ code: 'ORG_MISSING' }, { status: 503 });

  const { data: plan, error: planErr } = await supabase
    .from('student_fee_plans')
    .insert({
      organization_id: org.id,
      student_id: d.student_id,
      enrollment_id: d.enrollment_id || null,
      plan_title: d.plan_title,
      original_amount: d.original_amount,
      additional_charges: d.additional_charges,
      discount_amount: calc.discount_amount,
      scholarship_amount: calc.scholarship_amount,
      tax_percent: d.tax_percent,
      tax_amount: calc.tax_amount,
      total_payable: calc.total_payable_amount,
      outstanding_balance: calc.total_payable_amount,
      installment_plan_type: d.installment_plan_type,
      status: calc.total_payable_amount === 0 ? 'settled' : 'active',
      created_by: user.id,
    })
    .select('*')
    .single();

  if (planErr || !plan) {
    return NextResponse.json({ code: 'DB_ERROR', message: 'Could not create fee plan.' }, { status: 500 });
  }

  const schedule = generateInstallmentSchedule(
    calc.total_payable_amount,
    d.installment_plan_type,
    d.start_date,
    d.installment_count
  );

  if (schedule.length > 0) {
    await supabase.from('fee_installments').insert(
      schedule.map((inst) => ({
        fee_plan_id: plan.id,
        student_id: d.student_id,
        installment_number: inst.installment_number,
        label: inst.label,
        due_date: inst.due_date,
        amount_due: inst.amount_due,
        amount_paid: 0,
        status: 'pending',
      }))
    );
  }

  return NextResponse.json({ ok: true, plan, installments: schedule }, { status: 201 });
}
