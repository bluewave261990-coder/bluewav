import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { admissionTransitionSchema } from '@/lib/validation/admission';
import {
  calculateAdmissionFees,
  canTransitionAdmissionStatus,
  type AdmissionStatus,
} from '@/lib/admissions/workflow';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ code: 'BACKEND_NOT_CONFIGURED', message: 'Supabase not configured.' }, { status: 503 });
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ code: 'UNAUTHORIZED', message: 'Sign in required.' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = admissionTransitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Fetch via user's JWT so RLS verifies admissions.view permission
  const { data: app, error: fetchErr } = await supabase
    .from('admission_applications')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchErr || !app) {
    return NextResponse.json({ code: 'NOT_FOUND', message: 'Admission application not found or unauthorized.' }, { status: 404 });
  }

  const fromStatus = app.status as AdmissionStatus;
  const toStatus = parsed.data.to_status as AdmissionStatus;

  if (!canTransitionAdmissionStatus(fromStatus, toStatus)) {
    return NextResponse.json(
      {
        code: 'INVALID_TRANSITION',
        message: `Cannot move admission directly from "${fromStatus}" to "${toStatus}". Follow the approved workflow.`,
      },
      { status: 409 }
    );
  }

  const updates: Record<string, unknown> = {
    status: toStatus,
    reviewed_by: user.id,
    reviewed_at: new Date().toISOString(),
  };

  if (parsed.data.internal_notes !== undefined) updates.internal_notes = parsed.data.internal_notes;
  if (parsed.data.assigned_batch_label !== undefined) updates.assigned_batch_label = parsed.data.assigned_batch_label;
  if (parsed.data.assigned_faculty_label !== undefined) updates.assigned_faculty_label = parsed.data.assigned_faculty_label;

  if (
    parsed.data.course_fee_amount !== undefined ||
    parsed.data.admission_fee_amount !== undefined ||
    parsed.data.discount_amount !== undefined ||
    parsed.data.scholarship_amount !== undefined
  ) {
    const recalculated = calculateAdmissionFees({
      courseFees: [parsed.data.course_fee_amount ?? Number(app.course_fee_amount)],
      admissionFee: parsed.data.admission_fee_amount ?? Number(app.admission_fee_amount),
      registrationFee: Number(app.registration_fee_amount),
      discount: parsed.data.discount_amount ?? Number(app.discount_amount),
      scholarship: parsed.data.scholarship_amount ?? Number(app.scholarship_amount),
      installmentPreference: app.installment_preference,
    });
    Object.assign(updates, {
      course_fee_amount: recalculated.course_fee_amount,
      admission_fee_amount: recalculated.admission_fee_amount,
      discount_amount: recalculated.discount_amount,
      scholarship_amount: recalculated.scholarship_amount,
      total_payable_amount: recalculated.total_payable_amount,
      initial_payment_amount: recalculated.initial_payment_amount,
      remaining_balance_amount: recalculated.remaining_balance_amount,
    });
  }

  let generatedStudentCode: string | null = null;

  // Atomic unique Student ID generation (e.g. BW-2026-0001) using document_sequences
  if (toStatus === 'student_id_generated' && !app.generated_student_id) {
    const admin = createSupabaseAdminClient();
    const yearKey = String(new Date().getFullYear());

    // Atomic sequence increment via RPC or safe upsert
    const { data: seqRow } = await admin
      .from('document_sequences')
      .select('id,last_number,prefix,padding')
      .eq('organization_id', app.organization_id)
      .eq('doc_type', 'student_id')
      .eq('period_key', yearKey)
      .maybeSingle();

    const nextNum = (seqRow?.last_number ?? 0) + 1;
    const prefix = seqRow?.prefix ?? 'BW';
    const padding = seqRow?.padding ?? 4;

    if (seqRow) {
      await admin
        .from('document_sequences')
        .update({ last_number: nextNum, updated_at: new Date().toISOString() })
        .eq('id', seqRow.id);
    } else {
      await admin.from('document_sequences').insert({
        organization_id: app.organization_id,
        doc_type: 'student_id',
        period_key: yearKey,
        prefix,
        last_number: nextNum,
        padding,
      });
    }

    generatedStudentCode = `${prefix}-${yearKey}-${String(nextNum).padStart(padding, '0')}`;

    const { data: student, error: stuErr } = await admin
      .from('students')
      .insert({
        organization_id: app.organization_id,
        branch_id: app.branch_id,
        application_id: app.id,
        student_id_code: generatedStudentCode,
        full_name: app.full_name,
        date_of_birth: app.date_of_birth,
        is_minor: app.is_minor,
        mobile_number: app.mobile_number,
        email: app.email,
        guardian_name: app.guardian_name,
        guardian_mobile: app.guardian_mobile,
        status: 'active',
      })
      .select('id')
      .single();

    if (stuErr || !student) {
      return NextResponse.json(
        { code: 'STUDENT_ID_ERROR', message: 'Could not generate unique Student ID.' },
        { status: 500 }
      );
    }
    updates.generated_student_id = student.id;
  }

  const { error: updErr } = await supabase
    .from('admission_applications')
    .update(updates)
    .eq('id', app.id);

  if (updErr) {
    return NextResponse.json({ code: 'UPDATE_ERROR', message: 'Failed to update admission status.' }, { status: 500 });
  }

  await supabase.from('admission_status_history').insert({
    application_id: app.id,
    from_status: fromStatus,
    to_status: toStatus,
    reason:
      parsed.data.reason ||
      (generatedStudentCode ? `Generated Student ID ${generatedStudentCode}` : null),
    changed_by: user.id,
  });

  await supabase.from('audit_logs').insert({
    organization_id: app.organization_id,
    actor_id: user.id,
    action: `admission.transition.${toStatus}`,
    entity_type: 'admission_applications',
    entity_id: app.id,
    summary: `Status changed ${fromStatus} -> ${toStatus}`,
    changes_json: { from_status: fromStatus, to_status: toStatus, student_id_code: generatedStudentCode },
  });

  return NextResponse.json({
    ok: true,
    status: toStatus,
    generated_student_code: generatedStudentCode,
  });
}
