import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { admissionDraftSchema } from '@/lib/validation/admission';
import {
  calculateAdmissionFees,
  generateReadableCode,
  generateResumeToken,
  hashResumeToken,
  normalizePhoneIN,
} from '@/lib/admissions/workflow';
import { calculateAgeIST } from '@/lib/format';

function safeHashMatch(storedHash: string, candidateToken: string): boolean {
  const candidateHash = hashResumeToken(candidateToken);
  const a = Buffer.from(storedHash, 'hex');
  const b = Buffer.from(candidateHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const correlationId = crypto.randomUUID().slice(0, 8);
  try {
    const body = await request.json();
    const parsed = admissionDraftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { code: 'VALIDATION_ERROR', fieldErrors: parsed.error.flatten().fieldErrors, correlationId },
        { status: 400 }
      );
    }
    if (parsed.data.website_hp) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {
          code: 'BACKEND_NOT_CONFIGURED',
          message: 'Database credentials are not configured in .env.local yet.',
          correlationId,
        },
        { status: 503 }
      );
    }

    const admin = createSupabaseAdminClient();
    const d = parsed.data;
    const age = d.date_of_birth ? calculateAgeIST(d.date_of_birth) : null;
    const isMinor = age !== null && age < 18;

    // Server-side fee calculation from real catalog prices
    const courseSlugs = d.selected_courses.map((c) => c.slug);
    let courseFees: number[] = [];
    if (courseSlugs.length > 0) {
      const { data: dbCourses } = await admin
        .from('courses')
        .select('monthly_fee,full_course_fee')
        .in('slug', courseSlugs);
      courseFees = (dbCourses ?? []).map((c) => Number(c.full_course_fee ?? c.monthly_fee ?? 0));
    }
    const fees = calculateAdmissionFees({
      courseFees,
      installmentPreference: d.installment_preference,
    });

    // Updating an existing draft (requires matching resume_token!)
    if (d.application_id && d.resume_token) {
      const { data: existing } = await admin
        .from('admission_applications')
        .select('id,application_ref,status,resume_token_hash')
        .eq('id', d.application_id)
        .maybeSingle();

      if (!existing || existing.status !== 'draft' || !existing.resume_token_hash) {
        return NextResponse.json({ code: 'NOT_FOUND', message: 'Editable draft not found.', correlationId }, { status: 404 });
      }
      if (!safeHashMatch(existing.resume_token_hash, d.resume_token)) {
        return NextResponse.json({ code: 'FORBIDDEN', message: 'Invalid resume token.', correlationId }, { status: 403 });
      }

      const { error } = await admin
        .from('admission_applications')
        .update({
          full_name: d.full_name || 'Draft Applicant',
          date_of_birth: d.date_of_birth || null,
          calculated_age: age,
          is_minor: isMinor,
          gender: d.gender || null,
          mobile_number: d.mobile_number || '',
          phone_normalized: normalizePhoneIN(d.mobile_number || ''),
          alternate_mobile: d.alternate_mobile || null,
          email: d.email || null,
          address_line: d.address_line || null,
          city: d.city || null,
          state: d.state || null,
          pin_code: d.pin_code || null,
          country: d.country,
          guardian_name: d.guardian_name || null,
          guardian_relationship: d.guardian_relationship || null,
          guardian_mobile: d.guardian_mobile || null,
          guardian_alternate_mobile: d.guardian_alternate_mobile || null,
          guardian_email: d.guardian_email || null,
          emergency_contact: d.emergency_contact || null,
          school_or_college: d.school_or_college || null,
          qualification: d.qualification || null,
          occupation: d.occupation || null,
          previous_training: d.previous_training || null,
          previous_experience: d.previous_experience || null,
          existing_instruments: d.existing_instruments || null,
          learning_objectives: d.learning_objectives || null,
          course_category: d.course_category || null,
          selected_courses: d.selected_courses,
          course_level: d.course_level,
          course_duration: d.course_duration || null,
          learning_mode: d.learning_mode,
          class_format: d.class_format,
          preferred_faculty: d.preferred_faculty || null,
          preferred_batch: d.preferred_batch || null,
          preferred_days: d.preferred_days || null,
          preferred_timing: d.preferred_timing || null,
          expected_joining_date: d.expected_joining_date || null,
          installment_preference: d.installment_preference,
          payment_method_preference: d.payment_method_preference,
          course_fee_amount: fees.course_fee_amount,
          total_payable_amount: fees.total_payable_amount,
          initial_payment_amount: fees.initial_payment_amount,
          remaining_balance_amount: fees.remaining_balance_amount,
        })
        .eq('id', existing.id);

      if (error) {
        console.error('[admissions.draft.update]', { correlationId, code: error.code });
        return NextResponse.json({ code: 'DB_ERROR', message: 'Failed to save draft.', correlationId }, { status: 500 });
      }

      return NextResponse.json({
        ok: true,
        application_id: existing.id,
        application_ref: existing.application_ref,
        fees,
      });
    }

    // Creating a new draft
    const { data: org } = await admin.from('organizations').select('id').limit(1).maybeSingle();
    if (!org) {
      return NextResponse.json({ code: 'ORG_MISSING', message: 'Organization seed is not initialized.', correlationId }, { status: 503 });
    }

    const { rawToken, tokenHash } = generateResumeToken();
    const applicationRef = generateReadableCode('APP');
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const { data: created, error } = await admin
      .from('admission_applications')
      .insert({
        organization_id: org.id,
        enquiry_id: d.enquiry_id || null,
        application_ref: applicationRef,
        resume_token_hash: tokenHash,
        resume_token_expires_at: expiresAt,
        full_name: d.full_name || 'Draft Applicant',
        date_of_birth: d.date_of_birth || null,
        calculated_age: age,
        is_minor: isMinor,
        gender: d.gender || null,
        mobile_number: d.mobile_number || '',
        phone_normalized: normalizePhoneIN(d.mobile_number || ''),
        alternate_mobile: d.alternate_mobile || null,
        email: d.email || null,
        selected_courses: d.selected_courses,
        course_level: d.course_level,
        learning_mode: d.learning_mode,
        class_format: d.class_format,
        installment_preference: d.installment_preference,
        payment_method_preference: d.payment_method_preference,
        course_fee_amount: fees.course_fee_amount,
        total_payable_amount: fees.total_payable_amount,
        initial_payment_amount: fees.initial_payment_amount,
        remaining_balance_amount: fees.remaining_balance_amount,
        status: 'draft',
      })
      .select('id,application_ref')
      .single();

    if (error || !created) {
      console.error('[admissions.draft.create]', { correlationId, code: error?.code });
      return NextResponse.json({ code: 'DB_ERROR', message: 'Could not create draft.', correlationId }, { status: 500 });
    }

    return NextResponse.json(
      {
        ok: true,
        application_id: created.id,
        application_ref: created.application_ref,
        resume_token: rawToken, // Shown ONCE so applicant can resume securely
        expires_at: expiresAt,
        fees,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ code: 'BAD_REQUEST', message: 'Invalid JSON payload.', correlationId }, { status: 400 });
  }
}
