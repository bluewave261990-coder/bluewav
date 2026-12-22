import { z } from 'zod';
import { calculateAgeIST } from '@/lib/format';

const phoneRegex = /^[+]?[\d\s-]{8,16}$/;
const pinCodeRegex = /^\d{6}$/;
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ALLOWED_DOC_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;

export const MAX_DOC_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export const selectedCourseSchema = z.object({
  slug: z.string().min(1),
  name: z.string().min(1),
  course_code: z.string().min(1),
});

export const admissionDocumentMetaSchema = z.object({
  document_type: z.enum([
    'student_photo',
    'music_certificate',
    'guardian_consent',
    'optional_id',
    'other',
  ]),
  file_name: z.string().trim().min(1).max(200),
  mime_type: z.enum(ALLOWED_DOC_MIME_TYPES, {
    message: 'Only JPG, PNG, WebP, or PDF files are allowed (SVG/executables blocked).',
  }),
  file_size_bytes: z
    .number()
    .int()
    .positive()
    .max(MAX_DOC_FILE_BYTES, 'File must be 10 MB or smaller.'),
});

// Relaxed schema for Save Draft (Sections A–G partial)
export const admissionDraftSchema = z.object({
  application_id: z.string().uuid().optional(),
  resume_token: z.string().min(16).max(200).optional(),
  enquiry_id: z.string().uuid().optional().nullable(),

  // Section A
  full_name: z.string().trim().max(120).optional().default(''),
  date_of_birth: z.string().optional().default(''),
  gender: z.enum(['male', 'female', 'other', 'prefer_not_to_say']).optional().or(z.literal('')),
  mobile_number: z.string().trim().max(20).optional().default(''),
  alternate_mobile: z.string().trim().max(20).optional().default(''),
  email: z.string().trim().max(160).optional().default(''),
  address_line: z.string().trim().max(300).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  state: z.string().trim().max(80).optional().default(''),
  pin_code: z.string().trim().max(10).optional().default(''),
  country: z.string().trim().max(80).default('India'),

  // Section B
  guardian_name: z.string().trim().max(120).optional().default(''),
  guardian_relationship: z.string().trim().max(60).optional().default(''),
  guardian_mobile: z.string().trim().max(20).optional().default(''),
  guardian_alternate_mobile: z.string().trim().max(20).optional().default(''),
  guardian_email: z.string().trim().max(160).optional().default(''),
  emergency_contact: z.string().trim().max(120).optional().default(''),

  // Section C
  school_or_college: z.string().trim().max(160).optional().default(''),
  qualification: z.string().trim().max(120).optional().default(''),
  occupation: z.string().trim().max(120).optional().default(''),
  previous_training: z.string().trim().max(500).optional().default(''),
  previous_experience: z.string().trim().max(500).optional().default(''),
  existing_instruments: z.string().trim().max(300).optional().default(''),
  learning_objectives: z.string().trim().max(1000).optional().default(''),

  // Section D
  course_category: z.string().trim().max(100).optional().default(''),
  selected_courses: z.array(selectedCourseSchema).max(6).default([]),
  course_level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  course_duration: z.string().trim().max(80).optional().default(''),
  learning_mode: z.enum(['online', 'offline', 'hybrid']).default('offline'),
  class_format: z.enum(['group', 'personal']).default('group'),
  preferred_faculty: z.string().trim().max(120).optional().default(''),
  preferred_batch: z.string().trim().max(120).optional().default(''),
  preferred_days: z.string().trim().max(120).optional().default(''),
  preferred_timing: z.string().trim().max(120).optional().default(''),
  expected_joining_date: z.string().optional().default(''),

  // Section E
  documents: z.array(admissionDocumentMetaSchema).max(10).default([]),

  // Section F (Preferences only — amounts ALWAYS computed server-side!)
  installment_preference: z.enum(['full', 'quarterly', 'monthly', 'custom']).default('monthly'),
  payment_method_preference: z
    .enum(['online', 'upi', 'cash', 'card', 'bank_transfer', 'cheque'])
    .default('online'),
  scholarship_request: z.boolean().default(false),

  // Section G (Declarations & DPDP Consents)
  consent_accuracy: z.boolean().default(false),
  consent_academy_rules: z.boolean().default(false),
  consent_privacy_policy: z.boolean().default(false),
  consent_terms: z.boolean().default(false),
  consent_guardian_minor: z.boolean().default(false),
  consent_media_publication_optional: z.boolean().default(false),
  acknowledgement_name: z.string().trim().max(120).optional().default(''),
  website_hp: z.string().max(0).optional(),
});

// Strict schema for Final Submission (enforces DPDP minor rules server-side!)
export const admissionSubmitSchema = admissionDraftSchema.superRefine((data, ctx) => {
  if (data.full_name.trim().length < 2) {
    ctx.addIssue({ code: 'custom', path: ['full_name'], message: 'Student full name is required.' });
  }
  if (!isoDateRegex.test(data.date_of_birth)) {
    ctx.addIssue({ code: 'custom', path: ['date_of_birth'], message: 'Valid date of birth is required.' });
  }
  const age = calculateAgeIST(data.date_of_birth);
  if (age === null || age > 120) {
    ctx.addIssue({ code: 'custom', path: ['date_of_birth'], message: 'Please enter a valid date of birth.' });
  }
  if (!phoneRegex.test(data.mobile_number)) {
    ctx.addIssue({ code: 'custom', path: ['mobile_number'], message: 'Valid mobile number is required.' });
  }
  if (data.email && !z.string().email().safeParse(data.email).success) {
    ctx.addIssue({ code: 'custom', path: ['email'], message: 'Invalid email address.' });
  }
  if (data.pin_code && !pinCodeRegex.test(data.pin_code)) {
    ctx.addIssue({ code: 'custom', path: ['pin_code'], message: 'Enter a valid 6-digit Indian PIN code.' });
  }
  if (data.selected_courses.length === 0) {
    ctx.addIssue({ code: 'custom', path: ['selected_courses'], message: 'Select at least one course.' });
  }

  // DPDP Act 2023: Mandatory Guardian Info & Verifiable Consent if age < 18
  if (age !== null && age < 18) {
    if (data.guardian_name.trim().length < 2) {
      ctx.addIssue({
        code: 'custom',
        path: ['guardian_name'],
        message: 'Parent/Guardian name is mandatory for students under 18.',
      });
    }
    if (data.guardian_relationship.trim().length < 2) {
      ctx.addIssue({
        code: 'custom',
        path: ['guardian_relationship'],
        message: 'Relationship to student is mandatory for minors.',
      });
    }
    if (!phoneRegex.test(data.guardian_mobile)) {
      ctx.addIssue({
        code: 'custom',
        path: ['guardian_mobile'],
        message: 'Valid parent/guardian mobile number is mandatory for minors.',
      });
    }
    if (!data.consent_guardian_minor) {
      ctx.addIssue({
        code: 'custom',
        path: ['consent_guardian_minor'],
        message: 'Verifiable parent/guardian consent is required under India DPDP Act 2023.',
      });
    }
  }

  // Mandatory Declarations
  if (!data.consent_accuracy) {
    ctx.addIssue({ code: 'custom', path: ['consent_accuracy'], message: 'Please confirm information accuracy.' });
  }
  if (!data.consent_academy_rules) {
    ctx.addIssue({ code: 'custom', path: ['consent_academy_rules'], message: 'Please accept academy rules.' });
  }
  if (!data.consent_privacy_policy) {
    ctx.addIssue({ code: 'custom', path: ['consent_privacy_policy'], message: 'Please accept the privacy policy.' });
  }
  if (!data.consent_terms) {
    ctx.addIssue({ code: 'custom', path: ['consent_terms'], message: 'Please accept terms and conditions.' });
  }
  if (data.acknowledgement_name.trim().length < 2) {
    ctx.addIssue({ code: 'custom', path: ['acknowledgement_name'], message: 'Please type your name as digital acknowledgement.' });
  }
});

export type AdmissionDraftInput = z.infer<typeof admissionDraftSchema>;
export type AdmissionSubmitInput = z.infer<typeof admissionSubmitSchema>;

export const admissionTransitionSchema = z.object({
  to_status: z.enum([
    'under_review',
    'demo_class_scheduled',
    'counselling_completed',
    'approved',
    'fees_pending',
    'admission_confirmed',
    'student_id_generated',
    'batch_assigned',
    'student_account_activated',
    'on_hold',
    'rejected',
    'cancelled',
    'waitlisted',
  ]),
  reason: z.string().trim().max(500).optional(),
  internal_notes: z.string().trim().max(2000).optional(),
  assigned_batch_label: z.string().trim().max(120).optional(),
  assigned_faculty_label: z.string().trim().max(120).optional(),
  // Fee override only allowed for authorized admins
  course_fee_amount: z.number().min(0).max(1000000).optional(),
  admission_fee_amount: z.number().min(0).max(100000).optional(),
  discount_amount: z.number().min(0).max(500000).optional(),
  scholarship_amount: z.number().min(0).max(500000).optional(),
});
