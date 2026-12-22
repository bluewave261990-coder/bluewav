import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { admissionSubmitSchema } from '@/lib/validation/admission';
import {
  calculateAdmissionFees,
  generateReadableCode,
  hashResumeToken,
  normalizePhoneIN,
} from '@/lib/admissions/workflow';
import { calculateAgeIST } from '@/lib/format';

export async function POST(request: Request) {
  const correlationId = crypto.randomUUID().slice(0, 8);
  try {
    const body = await request.json();
    const parsed = admissionSubmitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          code: 'VALIDATION_ERROR',
          message: 'Please complete all required sections (including Guardian details if under 18).',
          fieldErrors: parsed.error.flatten().fieldErrors,
          correlationId,
        },
        { status: 400 }
      );
    }

    if (parsed.data.website_hp) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        {
          code: 'BACKEND_NOT_CONFIGURED',
          message:
            'Database credentials are not configured yet. Copy .env.example to .env.local and connect your Blue Waves Supabase project.',
          correlationId,
        },
        { status: 503 }
      );
    }

    const admin = createSupabaseAdminClient();
    const d = parsed.data;
    const age = calculateAgeIST(d.date_of_birth);
    const isMinor = age !== null && age < 18;
    const phoneNorm = normalizePhoneIN(d.mobile_number);

    // 1. Server-side fee calculation (NEVER trust client fee totals)
    const courseSlugs = d.selected_courses.map((c) => c.slug);
    const { data: dbCourses } = await admin
      .from('courses')
      .select('slug,admission_fee,monthly_fee,full_course_fee')
      .in('slug', courseSlugs);

    const courseFees = (dbCourses ?? []).map((c) => Number(c.full_course_fee ?? c.monthly_fee ?? 0));
    const admissionFee = (dbCourses ?? []).reduce((max, c) => Math.max(max, Number(c.admission_fee ?? 0)), 0);

    const fees = calculateAdmissionFees({
      courseFees,
      admissionFee,
      installmentPreference: d.installment_preference,
    });

    // 2. Duplicate admission detection (normalized phone + DOB or email)
    let potentialDuplicateOf: string | null = null;
    const { data: dupMatches } = await admin
      .from('admission_applications')
      .select('id,application_ref')
      .neq('status', 'draft')
      .eq('phone_normalized', phoneNorm)
      .eq('date_of_birth', d.date_of_birth)
      .limit(1);

    if (dupMatches && dupMatches.length > 0) {
      potentialDuplicateOf = dupMatches[0].id;
    } else if (d.email) {
      const { data: emailDup } = await admin
        .from('admission_applications')
        .select('id')
        .neq('status', 'draft')
        .ilike('email', d.email)
        .limit(1);
      if (emailDup && emailDup.length > 0) potentialDuplicateOf = emailDup[0].id;
    }

    const nowIso = new Date().toISOString();
    const ipHeader = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || null;
    const userAgent = request.headers.get('user-agent')?.slice(0, 250) || null;

    // 3. Upsert draft -> application_submitted OR create new submitted application
    let applicationId: string;
    let applicationRef: string;

    const payload = {
      full_name: d.full_name,
      date_of_birth: d.date_of_birth,
      calculated_age: age,
      is_minor: isMinor,
      gender: d.gender || null,
      mobile_number: d.mobile_number,
      phone_normalized: phoneNorm,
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
      guardian_consent_verified: isMinor ? d.consent_guardian_minor : false,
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
      course_fee_amount: fees.course_fee_amount,
      admission_fee_amount: fees.admission_fee_amount,
      registration_fee_amount: fees.registration_fee_amount,
      discount_amount: fees.discount_amount,
      scholarship_amount: fees.scholarship_amount,
      tax_amount: fees.tax_amount,
      total_payable_amount: fees.total_payable_amount,
      installment_preference: d.installment_preference,
      payment_method_preference: d.payment_method_preference,
      initial_payment_amount: fees.initial_payment_amount,
      remaining_balance_amount: fees.remaining_balance_amount,
      potential_duplicate_of: potentialDuplicateOf,
      status: 'application_submitted' as const, // NEVER auto-approve!
      submitted_at: nowIso,
      resume_token_hash: null, // Invalidate draft token after submission
    };

    if (d.application_id && d.resume_token) {
      const { data: existing } = await admin
        .from('admission_applications')
        .select('id,application_ref,status,resume_token_hash')
        .eq('id', d.application_id)
        .maybeSingle();

      if (!existing || existing.status !== 'draft' || !existing.resume_token_hash) {
        return NextResponse.json({ code: 'NOT_FOUND', message: 'Draft not found or already submitted.', correlationId }, { status: 404 });
      }
      const a = Buffer.from(existing.resume_token_hash, 'hex');
      const b = Buffer.from(hashResumeToken(d.resume_token), 'hex');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json({ code: 'FORBIDDEN', message: 'Invalid draft token.', correlationId }, { status: 403 });
      }

      const { error: updErr } = await admin
        .from('admission_applications')
        .update(payload)
        .eq('id', existing.id);
      if (updErr) throw updErr;

      applicationId = existing.id;
      applicationRef = existing.application_ref;
    } else {
      const { data: org } = await admin.from('organizations').select('id').limit(1).maybeSingle();
      if (!org) {
        return NextResponse.json({ code: 'ORG_MISSING', message: 'Organization seed missing.', correlationId }, { status: 503 });
      }
      applicationRef = generateReadableCode('APP');
      const { data: inserted, error: insErr } = await admin
        .from('admission_applications')
        .insert({
          ...payload,
          organization_id: org.id,
          enquiry_id: d.enquiry_id || null,
          application_ref: applicationRef,
        })
        .select('id')
        .single();
      if (insErr || !inserted) throw insErr;
      applicationId = inserted.id;
    }

    // 4. Record granular DPDP consents
    const consentRows = [
      { consent_type: 'information_accuracy', is_granted: d.consent_accuracy },
      { consent_type: 'academy_rules', is_granted: d.consent_academy_rules },
      { consent_type: 'privacy_policy', is_granted: d.consent_privacy_policy },
      { consent_type: 'terms_and_conditions', is_granted: d.consent_terms },
      { consent_type: 'media_publication_optional', is_granted: d.consent_media_publication_optional },
      { consent_type: 'digital_acknowledgement', is_granted: true },
    ];
    if (isMinor) {
      consentRows.push({ consent_type: 'guardian_consent_minor', is_granted: d.consent_guardian_minor });
    }

    await admin.from('admission_consents').upsert(
      consentRows.map((c) => ({
        application_id: applicationId,
        consent_type: c.consent_type,
        is_granted: c.is_granted,
        acknowledgement_name: d.acknowledgement_name,
        ip_address: ipHeader,
        user_agent: userAgent,
      })),
      { onConflict: 'application_id,consent_type' }
    );

    // 5. Record document metadata (validated mime/size)
    if (d.documents.length > 0) {
      await admin.from('admission_documents').insert(
        d.documents.map((doc) => ({
          application_id: applicationId,
          document_type: doc.document_type,
          file_name: doc.file_name,
          mime_type: doc.mime_type,
          file_size_bytes: doc.file_size_bytes,
          verification_status: 'pending',
        }))
      );
    }

    // 6. Append immutable status history
    await admin.from('admission_status_history').insert({
      application_id: applicationId,
      from_status: d.application_id ? 'draft' : null,
      to_status: 'application_submitted',
      reason: potentialDuplicateOf
        ? 'Submitted via public admission form (flagged as potential duplicate for manual review)'
        : 'Submitted via public admission form',
    });

    return NextResponse.json(
      {
        ok: true,
        application_id: applicationId,
        application_ref: applicationRef,
        status: 'application_submitted',
        is_minor: isMinor,
        duplicate_flagged: Boolean(potentialDuplicateOf),
        fees,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('[admissions.submit]', { correlationId, err: err instanceof Error ? err.message : 'unknown' });
    return NextResponse.json(
      { code: 'SERVER_ERROR', message: 'Could not submit application right now.', correlationId },
      { status: 500 }
    );
  }
}
