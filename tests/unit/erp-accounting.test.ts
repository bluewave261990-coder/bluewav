import { describe, expect, it } from 'vitest';
import {
  buildProfitAndLoss,
  computeGSTSplit,
  validateBalancedJournal,
} from '@/lib/accounting/engine';
import { calculatePayrollItem } from '@/lib/payroll/calculator';
import { buildCsvDocument, escapeCsvCell } from '@/lib/exports/csv';

describe('ERP Double-Entry Accounting, GST, Payroll & CSV Security', () => {
  it('enforces strictly balanced journal entries', () => {
    expect(
      validateBalancedJournal([
        { account_id: 'a1', debit: 5000, credit: 0 },
        { account_id: 'a2', debit: 0, credit: 5000 },
      ]).balanced
    ).toBe(true);

    expect(
      validateBalancedJournal([
        { account_id: 'a1', debit: 5000, credit: 0 },
        { account_id: 'a2', debit: 0, credit: 4999.99 },
      ]).balanced
    ).toBe(false);

    expect(
      validateBalancedJournal([{ account_id: 'a1', debit: 100, credit: 100 }]).balanced
    ).toBe(false);
  });

  it('splits GST cleanly into CGST/SGST or IGST', () => {
    expect(computeGSTSplit({ taxableAmount: 1000, gstPercent: 18, isInterState: false })).toEqual({
      cgst: 90,
      sgst: 90,
      igst: 0,
      totalTax: 180,
      grossTotal: 1180,
    });
    expect(computeGSTSplit({ taxableAmount: 1000, gstPercent: 18, isInterState: true })).toEqual({
      cgst: 0,
      sgst: 0,
      igst: 180,
      totalTax: 180,
      grossTotal: 1180,
    });
  });

  it('computes payroll accurately for monthly + per-class + deductions', () => {
    const res = calculatePayrollItem({
      baseSalary: 15000,
      classesCount: 10,
      perClassRate: 500,
      incentives: 2000,
      advanceRecovery: 3000,
      otherDeductions: 200,
    });
    expect(res.gross_pay).toBe(22000);
    expect(res.total_deductions).toBe(3200);
    expect(res.net_payable).toBe(18800);
  });

  it('neutralizes CSV spreadsheet formula injection attacks', () => {
    expect(escapeCsvCell('=CMD|"/C calc"!A0')).toBe('"\'=CMD|""/C calc""!A0"');
    expect(escapeCsvCell('+100')).toBe("'+100");
    const doc = buildCsvDocument(['Name', 'Amt'], [['Riya', 2500]]);
    expect(doc).toBe('Name,Amt\r\nRiya,2500');
    expect(buildProfitAndLoss({ totalIncome: 100000, totalExpenses: 40000 }).netProfit).toBe(60000);
  });
});
