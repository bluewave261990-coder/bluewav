import { z } from 'zod';

export const enrollmentCreateSchema = z.object({
  course_id: z.string().uuid(),
  course_version_id: z.string().uuid().optional().nullable(),
  course_level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  learning_mode: z.enum(['offline', 'online', 'hybrid']).default('offline'),
  class_format: z.enum(['group', 'personal']).default('group'),
});

export const batchCreateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  course_id: z.string().uuid(),
  faculty_id: z.string().uuid().optional().nullable(),
  classroom_id: z.string().uuid().optional().nullable(),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  class_days: z.array(z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])).default([]),
  start_time: z.string().optional().nullable(),
  end_time: z.string().optional().nullable(),
  max_capacity: z.number().int().min(1).max(200).default(15),
});

export const batchEnrollSchema = z.object({
  student_id: z.string().uuid(),
  enrollment_id: z.string().uuid().optional().nullable(),
});

export const classSessionCreateSchema = z
  .object({
    batch_id: z.string().uuid(),
    faculty_id: z.string().uuid().optional().nullable(),
    classroom_id: z.string().uuid().optional().nullable(),
    start_at: z.string().min(10),
    end_at: z.string().min(10),
    session_type: z.enum(['regular', 'makeup', 'extra', 'exam']).default('regular'),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((d) => new Date(d.end_at).getTime() > new Date(d.start_at).getTime(), {
    path: ['end_at'],
    message: 'Session end time must be after start time.',
  });

export const attendanceStatusSchema = z.enum([
  'present',
  'absent',
  'late',
  'leave',
  'holiday',
  'makeup_class',
  'cancelled_class',
]);

export const attendanceMarkBatchSchema = z.object({
  session_id: z.string().uuid(),
  batch_id: z.string().uuid(),
  records: z
    .array(
      z.object({
        student_id: z.string().uuid(),
        status: attendanceStatusSchema,
        remarks: z.string().trim().max(300).optional(),
        client_mutation_id: z.string().uuid().optional(),
      })
    )
    .min(1),
});

export const attendanceCorrectionSchema = z.object({
  attendance_id: z.string().uuid(),
  new_status: attendanceStatusSchema,
  reason: z.string().trim().min(5, 'Mandatory correction reason (min 5 characters).').max(500),
});

export const facultyCreateSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal('')),
  qualification: z.string().trim().max(200).optional(),
  specialization: z.string().trim().max(200).optional(),
  experience_years: z.number().min(0).max(70).optional(),
  employment_type: z.enum(['full_time', 'part_time', 'visiting', 'freelance']).default('full_time'),
  pay_model: z.enum(['monthly', 'per_class', 'per_hour', 'hybrid']).default('monthly'),
  base_salary: z.number().min(0).default(0),
  per_class_rate: z.number().min(0).default(0),
  per_hour_rate: z.number().min(0).default(0),
});
