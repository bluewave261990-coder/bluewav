import crypto from 'crypto';

export type AdmissionStatus =
  | 'draft'
  | 'application_submitted'
  | 'under_review'
  | 'demo_class_scheduled'
  | 'counselling_completed'
  | 'approved'
  | 'fees_pending'
  | 'admission_confirmed'
  | 'student_id_generated'
  | 'batch_assigned'
  | 'student_account_activated'
  | 'on_hold'
  | 'rejected'
  | 'cancelled'
  | 'waitlisted';

export const ADMISSION_STATUS_LABELS: Record<AdmissionStatus, string> = {
  draft: 'Draft',
  application_submitted: 'Application Submitted',
  under_review: 'Under Review',
  demo_class_scheduled: 'Demo Class Scheduled',
  counselling_completed: 'Counselling Completed',
  approved: 'Approved',
  fees_pending: 'Fees Pending',
  admission_confirmed: 'Admission Confirmed',
  student_id_generated: 'Student ID Generated',
  batch_assigned: 'Batch Assigned',
  student_account_activated: 'Account Activated',
  on_hold: 'On Hold',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
  waitlisted: 'Waitlisted',
};

/**
 * Enforces the exact Admission Approval Lifecycle from Master Prompt §13.
 * Never permits skipping straight from submitted -> student_account_activated.
 */
export const ALLOWED_ADMISSION_TRANSITIONS: Record<AdmissionStatus, AdmissionStatus[]> = {
  draft: ['application_submitted', 'cancelled'],
  application_submitted: ['under_review', 'on_hold', 'waitlisted', 'rejected', 'cancelled'],
  under_review: [
    'demo_class_scheduled',
    'counselling_completed',
    'approved',
    'on_hold',
    'waitlisted',
    'rejected',
    'cancelled',
  ],
  demo_class_scheduled: ['counselling_completed', 'approved', 'on_hold', 'waitlisted', 'rejected', 'cancelled'],
  counselling_completed: ['approved', 'on_hold', 'waitlisted', 'rejected', 'cancelled'],
  approved: ['fees_pending', 'admission_confirmed', 'on_hold', 'cancelled'],
  fees_pending: ['admission_confirmed', 'on_hold', 'cancelled'],
  admission_confirmed: ['student_id_generated', 'cancelled'],
  student_id_generated: ['batch_assigned', 'student_account_activated'],
  batch_assigned: ['student_account_activated'],
  student_account_activated: [],
  on_hold: ['under_review', 'approved', 'waitlisted', 'rejected', 'cancelled'],
  waitlisted: ['under_review', 'approved', 'rejected', 'cancelled'],
  rejected: ['under_review'],
  cancelled: [],
};

export function canTransitionAdmissionStatus(from: AdmissionStatus, to: AdmissionStatus): boolean {
  return ALLOWED_ADMISSION_TRANSITIONS[from]?.includes(to) ?? false;
}

/**
 * Normalizes Indian phone numbers to last 10 digits for reliable duplicate detection.
 */
export function normalizePhoneIN(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

export interface FeeBreakdownInput {
  courseFees: number[];
  admissionFee?: number;
  registrationFee?: number;
  discount?: number;
  scholarship?: number;
  gstPercent?: number;
  installmentPreference?: 'full' | 'quarterly' | 'monthly' | 'custom';
}

export interface FeeBreakdownResult {
  course_fee_amount: number;
  admission_fee_amount: number;
  registration_fee_amount: number;
  discount_amount: number;
  scholarship_amount: number;
  taxable_subtotal: number;
  tax_amount: number;
  total_payable_amount: number;
  initial_payment_amount: number;
  remaining_balance_amount: number;
}

const toPaise = (rupees: number) => Math.round((Number.isFinite(rupees) ? rupees : 0) * 100);
const fromPaise = (paise: number) => Math.round(paise) / 100;

/**
 * Server-side integer-paise fee calculator (prevents floating-point drift & client tampering).
 */
export function calculateAdmissionFees(input: FeeBreakdownInput): FeeBreakdownResult {
  const coursePaise = input.courseFees.reduce((sum, f) => sum + Math.max(0, toPaise(f)), 0);
  const admissionPaise = Math.max(0, toPaise(input.admissionFee ?? 0));
  const registrationPaise = Math.max(0, toPaise(input.registrationFee ?? 0));
  const grossPaise = coursePaise + admissionPaise + registrationPaise;

  const discountPaise = Math.min(grossPaise, Math.max(0, toPaise(input.discount ?? 0)));
  const afterDiscount = grossPaise - discountPaise;
  const scholarshipPaise = Math.min(afterDiscount, Math.max(0, toPaise(input.scholarship ?? 0)));
  const taxablePaise = afterDiscount - scholarshipPaise;

  const gstRate = Math.max(0, Math.min(28, input.gstPercent ?? 0));
  const taxPaise = Math.round((taxablePaise * gstRate) / 100);
  const totalPaise = taxablePaise + taxPaise;

  let initialPaise = totalPaise;
  if (input.installmentPreference === 'monthly') {
    initialPaise = Math.min(totalPaise, Math.round(coursePaise / 3) + admissionPaise + registrationPaise);
  } else if (input.installmentPreference === 'quarterly') {
    initialPaise = Math.min(totalPaise, Math.round(totalPaise / 2));
  }
  const remainingPaise = Math.max(0, totalPaise - initialPaise);

  return {
    course_fee_amount: fromPaise(coursePaise),
    admission_fee_amount: fromPaise(admissionPaise),
    registration_fee_amount: fromPaise(registrationPaise),
    discount_amount: fromPaise(discountPaise),
    scholarship_amount: fromPaise(scholarshipPaise),
    taxable_subtotal: fromPaise(taxablePaise),
    tax_amount: fromPaise(taxPaise),
    total_payable_amount: fromPaise(totalPaise),
    initial_payment_amount: fromPaise(initialPaise),
    remaining_balance_amount: fromPaise(remainingPaise),
  };
}

export function generateResumeToken(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(24).toString('base64url');
  const tokenHash = hashResumeToken(rawToken);
  return { rawToken, tokenHash };
}

export function hashResumeToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export function generateReadableCode(prefix: string, year?: number): string {
  const y = year ?? new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 999999).toString().padStart(6, '0');
  return `${prefix}-${y}-${suffix}`;
}
