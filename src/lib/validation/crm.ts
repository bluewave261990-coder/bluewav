import { z } from 'zod';
import { calculateAgeIST } from '@/lib/format';

const phoneRegex = /^[+]?[\d\s-]{8,16}$/;
const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const ENQUIRY_SOURCES = [
  'website',
  'whatsapp',
  'telephone',
  'walk-in',
  'instagram',
  'facebook',
  'referral',
  'workshop',
  'other',
] as const;

export const CRM_PIPELINE_STATUSES = [
  'new_enquiry',
  'contacted',
  'interested',
  'demo_scheduled',
  'demo_completed',
  'follow_up_required',
  'admission_confirmed',
  'not_interested',
  'closed',
] as const;

export const crmEnquiryCreateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().regex(phoneRegex, 'Enter a valid mobile number').max(20),
  email: z.string().trim().email().max(160).optional().or(z.literal('')),
  interested_in: z.string().trim().max(180).optional().or(z.literal('')),
  service_division: z
    .enum(['music-academy', 'recording-studio', 'music-production', 'general'])
    .default('music-academy'),
  source: z.enum(ENQUIRY_SOURCES).default('walk-in'),
  preferred_timing: z.string().trim().max(120).optional().or(z.literal('')),
  next_followup_at: z.string().optional().or(z.literal('')),
  counselling_notes: z.string().trim().max(2000).optional().or(z.literal('')),
  expected_joining_date: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  consent_given: z.boolean().default(true),
});

export const crmEnquiryPatchSchema = z.object({
  pipeline_status: z.enum(CRM_PIPELINE_STATUSES).optional(),
  demo_status: z
    .enum(['not_requested', 'requested', 'scheduled', 'completed', 'no_show', 'cancelled'])
    .optional(),
  counselling_notes: z.string().trim().max(2000).optional(),
  next_followup_at: z.string().optional().nullable(),
  assigned_counsellor_id: z.string().uuid().optional().nullable(),
  expected_joining_date: z.string().regex(isoDateRegex).optional().nullable(),
});

export const crmFollowupSchema = z.object({
  channel: z.enum(['phone', 'whatsapp', 'email', 'in_person', 'sms', 'note']).default('phone'),
  summary: z.string().trim().min(2).max(2000),
  outcome: z.string().trim().max(300).optional().or(z.literal('')),
  next_followup_at: z.string().optional().or(z.literal('')),
});

export const demoBookingSchema = z.object({
  full_name: z.string().trim().min(2, 'Please enter your full name').max(120),
  phone: z.string().trim().regex(phoneRegex, 'Please enter a valid mobile number').max(20),
  email: z.string().trim().email('Please enter a valid email').max(160).optional().or(z.literal('')),
  course_slug: z.string().trim().max(100).optional().or(z.literal('')),
  course_name: z.string().trim().min(2, 'Please select or enter a course').max(150),
  preferred_date: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  preferred_slot: z.string().trim().max(80).optional().or(z.literal('')),
  learning_mode: z.enum(['offline', 'online', 'hybrid']).default('offline'),
  notes: z.string().trim().max(1000).optional().or(z.literal('')),
  consent_given: z.boolean().refine((v) => v === true, {
    message: 'Consent is required to book a demo class.',
  }),
  website_hp: z.string().max(0).optional(),
});
