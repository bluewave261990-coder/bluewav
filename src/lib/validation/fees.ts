import { z } from 'zod';

export const feePlanCreateSchema = z.object({
  student_id: z.string().uuid(),
  enrollment_id: z.string().uuid().optional().nullable(),
  plan_title: z.string().trim().min(2).max(160),
  original_amount: z.number().min(0).max(5000000),
  additional_charges: z.number().min(0).max(500000).default(0),
  discount_amount: z.number().min(0).max(500000).default(0),
  scholarship_amount: z.number().min(0).max(500000).default(0),
  tax_percent: z.number().min(0).max(28).default(0),
  installment_plan_type: z.enum(['full', 'quarterly', 'monthly', 'custom']).default('monthly'),
  installment_count: z.number().int().min(1).max(36).optional(),
  start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export const offlinePaymentSchema = z.object({
  fee_plan_id: z.string().uuid(),
  amount: z.number().positive().max(5000000),
  payment_mode: z.enum(['cash', 'upi', 'card', 'bank_transfer', 'cheque']),
  reference_number: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const refundCreateSchema = z.object({
  payment_id: z.string().uuid(),
  amount: z.number().positive().max(5000000),
  refund_mode: z.enum(['cash', 'upi', 'bank_transfer', 'online_gateway', 'credit_note']),
  reason: z.string().trim().min(5, 'Refund reason is mandatory.').max(500),
});

export const razorpayOrderRequestSchema = z.object({
  fee_plan_id: z.string().uuid(),
  installment_id: z.string().uuid().optional(),
  idempotency_key: z.string().min(8).max(120),
});
