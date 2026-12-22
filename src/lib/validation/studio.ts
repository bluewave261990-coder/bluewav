import { z } from 'zod';

export const studioBookingRequestSchema = z
  .object({
    room_id: z.string().uuid(),
    client_name: z.string().trim().min(2).max(120),
    mobile_number: z.string().trim().min(8).max(20),
    email: z.string().trim().email().optional().or(z.literal('')),
    service_type: z.string().trim().min(2).max(120),
    start_at: z.string().min(10),
    end_at: z.string().min(10),
    artist_count: z.number().int().min(1).max(50).default(1),
    project_description: z.string().trim().max(1500).optional(),
    equipment_requirements: z.string().trim().max(800).optional(),
    engineer_required: z.boolean().default(true),
    special_instructions: z.string().trim().max(800).optional(),
  })
  .refine((d) => new Date(d.end_at).getTime() > new Date(d.start_at).getTime(), {
    path: ['end_at'],
    message: 'End time must be after start time.',
  });

export const bookingStatusSchema = z.object({
  to_status: z.enum([
    'pending_approval',
    'payment_pending',
    'confirmed',
    'in_progress',
    'completed',
    'cancelled',
    'rescheduled',
    'no_show',
  ]),
  reason: z.string().trim().max(500).optional(),
});

export const projectExpenseSchema = z.object({
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().min(2).max(300),
  amount: z.number().positive().max(10000000),
  expense_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
