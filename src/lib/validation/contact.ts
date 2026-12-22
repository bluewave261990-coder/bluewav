import { z } from 'zod';

const indianPhoneRegex = /^[+]?[\d\s-]{8,16}$/;

export const enquirySchema = z.object({
  enquiry_type: z
    .enum(['general', 'academy', 'demo_class', 'studio_booking', 'production', 'career'])
    .default('general'),
  full_name: z.string().trim().min(2, 'Please enter your full name').max(120),
  phone: z
    .string()
    .trim()
    .regex(indianPhoneRegex, 'Please enter a valid mobile number')
    .max(20),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(160)
    .optional()
    .or(z.literal('')),
  interested_in: z.string().trim().max(180).optional().or(z.literal('')),
  preferred_timing: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().max(2000).optional().or(z.literal('')),
  source: z.string().trim().max(60).default('website'),
  consent_given: z.boolean().refine((v) => v === true, {
    message: 'Consent is required so our team can contact you.',
  }),
  // Honeypot anti-spam field (must remain empty)
  website_hp: z.string().max(0).optional(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;

export const cmsPageStatusSchema = z.enum([
  'draft',
  'preview',
  'published',
  'unpublished',
  'archived',
]);
