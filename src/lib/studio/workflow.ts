export const PRODUCTION_STAGES = [
  'enquiry',
  'quotation',
  'client_approval',
  'advance_payment',
  'composition',
  'arrangement',
  'recording',
  'editing',
  'mixing',
  'mastering',
  'client_review',
  'revisions',
  'final_approval',
  'delivery',
  'project_closure',
] as const;

export type ProductionStage = (typeof PRODUCTION_STAGES)[number];

export interface StudioPriceResult {
  hours: number;
  baseAmount: number;
  engineerAmount: number;
  totalEstimate: number;
}

/**
 * Estimates studio session cost server-side using room hourly / half-day (4h) / full-day (8h) rates.
 */
export function calculateStudioSessionPrice(params: {
  hours: number;
  hourlyRate: number;
  halfDayRate?: number | null;
  fullDayRate?: number | null;
  engineerRequired?: boolean;
  engineerHourlyRate?: number;
}): StudioPriceResult {
  const hrs = Math.max(0.5, params.hours);
  let basePaise = Math.round(hrs * Math.max(0, params.hourlyRate) * 100);

  if (hrs >= 8 && params.fullDayRate && params.fullDayRate > 0) {
    const days = Math.floor(hrs / 8);
    const rem = hrs - days * 8;
    basePaise = Math.round((days * params.fullDayRate + rem * params.hourlyRate) * 100);
  } else if (hrs >= 4 && params.halfDayRate && params.halfDayRate > 0) {
    basePaise = Math.round((params.halfDayRate + (hrs - 4) * params.hourlyRate) * 100);
  }

  const engPaise =
    params.engineerRequired && params.engineerHourlyRate
      ? Math.round(hrs * Math.max(0, params.engineerHourlyRate) * 100)
      : 0;

  return {
    hours: hrs,
    baseAmount: basePaise / 100,
    engineerAmount: engPaise / 100,
    totalEstimate: (basePaise + engPaise) / 100,
  };
}

export function calculateProjectProfitability(params: {
  revenue: number;
  actualExpenses: number;
}): { profit: number; marginPercent: number } {
  const revPaise = Math.round(params.revenue * 100);
  const expPaise = Math.round(params.actualExpenses * 100);
  const profitPaise = revPaise - expPaise;
  const marginPercent = revPaise <= 0 ? 0 : Math.round((profitPaise / revPaise) * 1000) / 10;
  return { profit: profitPaise / 100, marginPercent };
}

export function canUnlockFinalDelivery(params: {
  remainingBalance: number;
  adminOverride?: boolean;
}): boolean {
  return params.remainingBalance <= 0 || Boolean(params.adminOverride);
}
