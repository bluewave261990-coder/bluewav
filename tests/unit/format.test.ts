import { describe, expect, it } from 'vitest';
import {
  calculateAgeIST,
  formatDateIN,
  formatDuration,
  formatINR,
  getIndianFinancialYearKey,
  isMinorUnderDPDP,
} from '@/lib/format';

describe('Indian localization & DPDP age helpers', () => {
  it('formats INR using Indian grouping', () => {
    expect(formatINR(125000)).toContain('1,25,000');
    expect(formatINR(2500.5, true)).toContain('2,500.50');
    expect(formatINR(null)).toBe('—');
  });

  it('formats dates as DD/MM/YYYY in Asia/Kolkata', () => {
    // 2026-12-21T19:00:00Z is 2026-12-22 00:30 IST
    expect(formatDateIN('2026-12-21T19:00:00Z')).toBe('22/12/2026');
    expect(formatDateIN('2026-04-01T06:00:00Z')).toBe('01/04/2026');
  });

  it('formats audio durations correctly', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(65)).toBe('1:05');
    expect(formatDuration(185)).toBe('3:05');
  });

  it('calculates exact age and DPDP minor status (<18)', () => {
    const ref = new Date('2026-12-21T12:00:00Z');
    expect(calculateAgeIST('2010-12-22', ref)).toBe(15);
    expect(isMinorUnderDPDP('2008-12-22', ref)).toBe(true); // turns 18 tomorrow
    expect(isMinorUnderDPDP('2008-12-21', ref)).toBe(false); // turns 18 today
    expect(calculateAgeIST('2010-02-31', ref)).toBeNull(); // invalid calendar date
  });

  it('computes Indian Financial Year keys (April–March)', () => {
    expect(getIndianFinancialYearKey(new Date('2026-03-31T10:00:00Z'))).toBe('2526');
    expect(getIndianFinancialYearKey(new Date('2026-04-01T10:00:00Z'))).toBe('2627');
  });
});
