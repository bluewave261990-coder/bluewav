import { z } from 'zod';

export const lessonProgressSchema = z.object({
  student_id: z.string().uuid(),
  material_id: z.string().uuid(),
  is_completed: z.boolean(),
});

export const examResultEntrySchema = z.object({
  examination_id: z.string().uuid(),
  student_id: z.string().uuid(),
  marks_obtained: z.number().min(0).max(1000),
  is_retest: z.boolean().default(false),
  faculty_comments: z.string().trim().max(1000).optional(),
  improvement_suggestions: z.string().trim().max(1000).optional(),
  is_published: z.boolean().default(false),
});

export const certificateIssueSchema = z.object({
  student_id: z.string().uuid().optional().nullable(),
  course_id: z.string().uuid().optional().nullable(),
  certificate_type: z.enum([
    'admission_confirmation',
    'bonafide',
    'course_completion',
    'workshop_participation',
    'achievement',
  ]),
  holder_name: z.string().trim().min(2).max(140),
  title: z.string().trim().min(3).max(200),
});

export const certificateRevokeSchema = z.object({
  reason: z.string().trim().min(5, 'Revocation reason is required.').max(500),
});
