// Integer-paise fee ledger, installment splitting & FIFO allocation helpers.
// ZERO floating-point arithmetic used for financial mutations.

const toPaise = (rupees: number) => Math.round((Number.isFinite(rupees) ? rupees : 0) * 100);
const fromPaise = (paise: number) => Math.round(paise) / 100;

export interface GeneratedInstallment {
  installment_number: number;
  label: string;
  due_date: string; // YYYY-MM-DD
  amount_due: number;
}

export function generateInstallmentSchedule(
  totalRupees: number,
  planType: 'full' | 'quarterly' | 'monthly' | 'custom',
  startDateISO: string,
  customCount?: number
): GeneratedInstallment[] {
  const totalPaise = Math.max(0, toPaise(totalRupees));
  if (totalPaise === 0) return [];

  const count =
    planType === 'full'
      ? 1
      : planType === 'quarterly'
      ? 4
      : planType === 'monthly'
      ? Math.max(1, customCount ?? 3)
      : Math.max(1, customCount ?? 1);

  const monthStep = planType === 'quarterly' ? 3 : 1;
  const baseShare = Math.floor(totalPaise / count);
  const remainder = totalPaise - baseShare * count;

  const baseDate = new Date(`${startDateISO}T00:00:00Z`);
  const list: GeneratedInstallment[] = [];

  for (let i = 0; i < count; i++) {
    const due = new Date(baseDate);
    due.setUTCMonth(due.getUTCMonth() + i * monthStep);
    const amountPaise = i === count - 1 ? baseShare + remainder : baseShare;
    list.push({
      installment_number: i + 1,
      label: count === 1 ? 'Full Course Payment' : `Installment ${i + 1} of ${count}`,
      due_date: due.toISOString().slice(0, 10),
      amount_due: fromPaise(amountPaise),
    });
  }
  return list;
}

export interface InstallmentRow {
  id: string;
  due_date: string;
  amount_due: number;
  amount_paid: number;
}

export interface AllocationPlan {
  allocations: Array<{
    installment_id: string;
    allocated_amount: number;
    new_amount_paid: number;
    new_status: 'pending' | 'partial' | 'paid';
  }>;
  unallocated_advance: number;
}

/**
 * Allocates a verified payment amount FIFO across oldest due unpaid installments.
 */
export function allocatePaymentToInstallments(
  paymentRupees: number,
  installments: InstallmentRow[]
): AllocationPlan {
  let remainingPaise = Math.max(0, toPaise(paymentRupees));
  const sorted = [...installments].sort((a, b) => a.due_date.localeCompare(b.due_date));
  const allocations: AllocationPlan['allocations'] = [];

  for (const inst of sorted) {
    if (remainingPaise <= 0) break;
    const duePaise = toPaise(inst.amount_due);
    const paidPaise = toPaise(inst.amount_paid);
    const openPaise = Math.max(0, duePaise - paidPaise);
    if (openPaise === 0) continue;

    const takePaise = Math.min(openPaise, remainingPaise);
    const newPaidPaise = paidPaise + takePaise;
    remainingPaise -= takePaise;

    allocations.push({
      installment_id: inst.id,
      allocated_amount: fromPaise(takePaise),
      new_amount_paid: fromPaise(newPaidPaise),
      new_status: newPaidPaise >= duePaise ? 'paid' : 'partial',
    });
  }

  return {
    allocations,
    unallocated_advance: fromPaise(remainingPaise),
  };
}

export function computeOutstandingBalance(params: {
  totalPayable: number;
  totalReceived: number;
  totalRefunded: number;
}): number {
  const netPaidPaise = toPaise(params.totalReceived) - toPaise(params.totalRefunded);
  return fromPaise(Math.max(0, toPaise(params.totalPayable) - Math.max(0, netPaidPaise)));
}
