// Integer-paise Double-Entry Accounting Engine & GST Calculator

const toPaise = (v: number) => Math.round((Number.isFinite(v) ? v : 0) * 100);
const fromPaise = (p: number) => Math.round(p) / 100;

export interface JournalLineInput {
  account_id: string;
  account_type?: 'asset' | 'liability' | 'equity' | 'income' | 'expense';
  debit: number;
  credit: number;
  narration?: string;
}

export function validateBalancedJournal(lines: JournalLineInput[]): {
  balanced: boolean;
  totalDebit: number;
  totalCredit: number;
  error?: string;
} {
  if (lines.length < 2) {
    return { balanced: false, totalDebit: 0, totalCredit: 0, error: 'A journal entry requires at least 2 lines.' };
  }

  let debitPaise = 0;
  let creditPaise = 0;
  for (const line of lines) {
    const d = toPaise(line.debit);
    const c = toPaise(line.credit);
    if (d < 0 || c < 0) return { balanced: false, totalDebit: 0, totalCredit: 0, error: 'Negative amounts are prohibited.' };
    if (d > 0 && c > 0) return { balanced: false, totalDebit: 0, totalCredit: 0, error: 'A single line cannot have both debit and credit.' };
    debitPaise += d;
    creditPaise += c;
  }

  if (debitPaise <= 0) {
    return { balanced: false, totalDebit: 0, totalCredit: 0, error: 'Journal entry total must be greater than zero.' };
  }
  if (debitPaise !== creditPaise) {
    return {
      balanced: false,
      totalDebit: fromPaise(debitPaise),
      totalCredit: fromPaise(creditPaise),
      error: `Entry unbalanced: debit ${fromPaise(debitPaise)} != credit ${fromPaise(creditPaise)}.`,
    };
  }
  return { balanced: true, totalDebit: fromPaise(debitPaise), totalCredit: fromPaise(creditPaise) };
}

export function computeGSTSplit(params: {
  taxableAmount: number;
  gstPercent: number;
  isInterState: boolean;
}): { cgst: number; sgst: number; igst: number; totalTax: number; grossTotal: number } {
  const basePaise = Math.max(0, toPaise(params.taxableAmount));
  const rate = Math.max(0, Math.min(28, params.gstPercent));
  const totalTaxPaise = Math.round((basePaise * rate) / 100);

  if (params.isInterState) {
    return {
      cgst: 0,
      sgst: 0,
      igst: fromPaise(totalTaxPaise),
      totalTax: fromPaise(totalTaxPaise),
      grossTotal: fromPaise(basePaise + totalTaxPaise),
    };
  }

  const cgstPaise = Math.floor(totalTaxPaise / 2);
  const sgstPaise = totalTaxPaise - cgstPaise;
  return {
    cgst: fromPaise(cgstPaise),
    sgst: fromPaise(sgstPaise),
    igst: 0,
    totalTax: fromPaise(totalTaxPaise),
    grossTotal: fromPaise(basePaise + totalTaxPaise),
  };
}

export function buildProfitAndLoss(params: {
  totalIncome: number;
  totalExpenses: number;
}): { income: number; expenses: number; netProfit: number } {
  const inc = toPaise(params.totalIncome);
  const exp = toPaise(params.totalExpenses);
  return {
    income: fromPaise(inc),
    expenses: fromPaise(exp),
    netProfit: fromPaise(inc - exp),
  };
}
