import { describe, expect, it } from 'vitest';
import {
  calculateProjectProfitability,
  calculateStudioSessionPrice,
  canUnlockFinalDelivery,
  PRODUCTION_STAGES,
} from '@/lib/studio/workflow';

describe('Studio pricing & Production project workflow', () => {
  it('uses half-day and full-day package rates cleanly', () => {
    expect(
      calculateStudioSessionPrice({
        hours: 3,
        hourlyRate: 1000,
        halfDayRate: 3500,
        fullDayRate: 6500,
      }).totalEstimate
    ).toBe(3000);

    expect(
      calculateStudioSessionPrice({
        hours: 4,
        hourlyRate: 1000,
        halfDayRate: 3500,
        fullDayRate: 6500,
      }).totalEstimate
    ).toBe(3500);

    expect(
      calculateStudioSessionPrice({
        hours: 8,
        hourlyRate: 1000,
        halfDayRate: 3500,
        fullDayRate: 6500,
        engineerRequired: true,
        engineerHourlyRate: 500,
      }).totalEstimate
    ).toBe(10500);
  });

  it('defines all 15 music production stages from Master Prompt §25', () => {
    expect(PRODUCTION_STAGES).toHaveLength(15);
    expect(PRODUCTION_STAGES[0]).toBe('enquiry');
    expect(PRODUCTION_STAGES[14]).toBe('project_closure');
  });

  it('calculates project profit and enforces payment-gated master delivery', () => {
    expect(calculateProjectProfitability({ revenue: 50000, actualExpenses: 20000 })).toEqual({
      profit: 30000,
      marginPercent: 60,
    });
    expect(canUnlockFinalDelivery({ remainingBalance: 1000 })).toBe(false);
    expect(canUnlockFinalDelivery({ remainingBalance: 0 })).toBe(true);
    expect(canUnlockFinalDelivery({ remainingBalance: 1000, adminOverride: true })).toBe(true);
  });
});
