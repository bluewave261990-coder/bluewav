import crypto from 'crypto';
import { describe, expect, it } from 'vitest';
import {
  allocatePaymentToInstallments,
  computeOutstandingBalance,
  generateInstallmentSchedule,
} from '@/lib/fees/ledger';
import {
  verifyRazorpayCheckoutSignature,
  verifyRazorpayWebhookSignature,
} from '@/lib/razorpay/client';

describe('Fees, Installments & Razorpay HMAC verification', () => {
  it('splits ₹10,000 into 3 exact installments with remainder on final installment', () => {
    const schedule = generateInstallmentSchedule(10000, 'monthly', '2026-04-01', 3);
    expect(schedule).toHaveLength(3);
    expect(schedule[0].amount_due).toBe(3333.33);
    expect(schedule[1].amount_due).toBe(3333.33);
    expect(schedule[2].amount_due).toBe(3333.34);
    const sum = schedule.reduce((s, i) => s + Math.round(i.amount_due * 100), 0);
    expect(sum).toBe(1000000);
  });

  it('allocates partial payments FIFO across oldest due installments', () => {
    const plan = allocatePaymentToInstallments(4500, [
      { id: 'inst-2', due_date: '2026-05-01', amount_due: 3000, amount_paid: 0 },
      { id: 'inst-1', due_date: '2026-04-01', amount_due: 3000, amount_paid: 0 },
    ]);
    expect(plan.allocations).toHaveLength(2);
    expect(plan.allocations[0]).toMatchObject({
      installment_id: 'inst-1',
      allocated_amount: 3000,
      new_status: 'paid',
    });
    expect(plan.allocations[1]).toMatchObject({
      installment_id: 'inst-2',
      allocated_amount: 1500,
      new_status: 'partial',
    });
    expect(plan.unallocated_advance).toBe(0);
  });

  it('computes outstanding balance accurately after refunds', () => {
    expect(
      computeOutstandingBalance({
        totalPayable: 10000,
        totalReceived: 6000,
        totalRefunded: 1500,
      })
    ).toBe(5500);
  });

  it('verifies Razorpay checkout HMAC-SHA256 signature and rejects tampered payloads', () => {
    const secret = 'test_secret_123';
    const orderId = 'order_ABC';
    const paymentId = 'pay_XYZ';
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    expect(verifyRazorpayCheckoutSignature({ orderId, paymentId, signature: validSig, secret })).toBe(true);
    expect(verifyRazorpayCheckoutSignature({ orderId, paymentId: 'pay_TAMPER', signature: validSig, secret })).toBe(false);
    expect(verifyRazorpayCheckoutSignature({ orderId, paymentId, signature: validSig, secret: 'wrong' })).toBe(false);
  });

  it('verifies Razorpay webhook HMAC-SHA256 signature securely', () => {
    const webhookSecret = 'whsec_test_987';
    const rawBody = JSON.stringify({ event: 'payment.captured', amount: 250000 });
    const sig = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

    expect(verifyRazorpayWebhookSignature({ rawBody, signature: sig, webhookSecret })).toBe(true);
    expect(verifyRazorpayWebhookSignature({ rawBody: rawBody + ' ', signature: sig, webhookSecret })).toBe(false);
  });
});
