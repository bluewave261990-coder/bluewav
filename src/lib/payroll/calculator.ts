const toPaise = (v: number) => Math.round((Number.isFinite(v) ? v : 0) * 100);
const fromPaise = (p: number) => Math.round(p) / 100;

export interface PayrollCalcInput {
  baseSalary?: number;
  classesCount?: number;
  perClassRate?: number;
  sessionsCount?: number;
  perSessionRate?: number;
  overtimePay?: number;
  incentives?: number;
  advanceRecovery?: number;
  otherDeductions?: number;
}

export function calculatePayrollItem(input: PayrollCalcInput) {
  const basePaise = Math.max(0, toPaise(input.baseSalary ?? 0));
  const classPaise = Math.max(0, Math.round((input.classesCount ?? 0) * toPaise(input.perClassRate ?? 0)));
  const sessionPaise = Math.max(0, Math.round((input.sessionsCount ?? 0) * toPaise(input.perSessionRate ?? 0)));
  const otPaise = Math.max(0, toPaise(input.overtimePay ?? 0));
  const incPaise = Math.max(0, toPaise(input.incentives ?? 0));

  const grossPaise = basePaise + classPaise + sessionPaise + otPaise + incPaise;
  const advPaise = Math.max(0, toPaise(input.advanceRecovery ?? 0));
  const dedPaise = Math.max(0, toPaise(input.otherDeductions ?? 0));
  const totalDedPaise = advPaise + dedPaise;
  const netPaise = Math.max(0, grossPaise - totalDedPaise);

  return {
    base_pay: fromPaise(basePaise),
    class_or_session_pay: fromPaise(classPaise + sessionPaise),
    overtime_pay: fromPaise(otPaise),
    incentives: fromPaise(incPaise),
    gross_pay: fromPaise(grossPaise),
    advance_recovery: fromPaise(advPaise),
    other_deductions: fromPaise(dedPaise),
    total_deductions: fromPaise(totalDedPaise),
    net_payable: fromPaise(netPaise),
  };
}
