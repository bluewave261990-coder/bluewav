import { describe, expect, it } from 'vitest';
import {
  calculateAdmissionFees,
  canTransitionAdmissionStatus,
  generateResumeToken,
  hashResumeToken,
  normalizePhoneIN,
} from '@/lib/admissions/workflow';
import {
  admissionDocumentMetaSchema,
  admissionSubmitSchema,
} from '@/lib/validation/admission';

describe('Admission lifecycle workflow & security rules', () => {
  it('enforces valid lifecycle transitions and blocks illegal skips', () => {
    expect(canTransitionAdmissionStatus('application_submitted', 'under_review')).toBe(true);
    expect(canTransitionAdmissionStatus('admission_confirmed', 'student_id_generated')).toBe(true);
    expect(canTransitionAdmissionStatus('application_submitted', 'student_account_activated')).toBe(false);
    expect(canTransitionAdmissionStatus('draft', 'approved')).toBe(false);
    expect(canTransitionAdmissionStatus('student_account_activated', 'rejected')).toBe(false);
  });

  it('computes fees accurately in integer paise without floating-point drift', () => {
    const res = calculateAdmissionFees({
      courseFees: [2500.1, 1499.9], // 4000.00
      admissionFee: 500,
      registrationFee: 0,
      discount: 200,
      scholarship: 300,
      gstPercent: 18,
      installmentPreference: 'full',
    });
    expect(res.course_fee_amount).toBe(4000);
    expect(res.taxable_subtotal).toBe(4000);
    expect(res.tax_amount).toBe(720);
    expect(res.total_payable_amount).toBe(4720);
    expect(res.remaining_balance_amount).toBe(0);
  });

  it('caps discount and scholarship so total never goes negative', () => {
    const res = calculateAdmissionFees({
      courseFees: [1000],
      discount: 5000,
      scholarship: 5000,
    });
    expect(res.discount_amount).toBe(1000);
    expect(res.scholarship_amount).toBe(0);
    expect(res.total_payable_amount).toBe(0);
  });

  it('requires guardian info and verifiable consent for minor applicants (<18)', () => {
    const baseMinor = {
      full_name: 'Aarav Patel',
      date_of_birth: '2014-05-10', // minor in 2026
      mobile_number: '9876543210',
      selected_courses: [{ slug: 'piano', name: 'Piano', course_code: 'CRS-KEY-02' }],
      consent_accuracy: true,
      consent_academy_rules: true,
      consent_privacy_policy: true,
      consent_terms: true,
      acknowledgement_name: 'Parent Name',
    };

    expect(admissionSubmitSchema.safeParse(baseMinor).success).toBe(false);

    expect(
      admissionSubmitSchema.safeParse({
        ...baseMinor,
        guardian_name: 'Meera Patel',
        guardian_relationship: 'Mother',
        guardian_mobile: '9876501234',
        consent_guardian_minor: true,
      }).success
    ).toBe(true);
  });

  it('blocks SVG and oversized document uploads', () => {
    expect(
      admissionDocumentMetaSchema.safeParse({
        document_type: 'student_photo',
        file_name: 'xss.svg',
        mime_type: 'image/svg+xml',
        file_size_bytes: 1200,
      }).success
    ).toBe(false);

    expect(
      admissionDocumentMetaSchema.safeParse({
        document_type: 'music_certificate',
        file_name: 'huge.pdf',
        mime_type: 'application/pdf',
        file_size_bytes: 20 * 1024 * 1024,
      }).success
    ).toBe(false);
  });

  it('normalizes Indian phone numbers and hashes resume tokens deterministically', () => {
    expect(normalizePhoneIN('+91 98765-43210')).toBe('9876543210');
    const { rawToken, tokenHash } = generateResumeToken();
    expect(rawToken.length).toBeGreaterThanOrEqual(24);
    expect(hashResumeToken(rawToken)).toBe(tokenHash);
    expect(tokenHash).not.toContain(rawToken);
  });
});
