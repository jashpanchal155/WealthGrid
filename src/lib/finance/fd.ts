export type CompoundingFrequency =
  | "quarterly"
  | "monthly"
  | "half-yearly"
  | "yearly";

export interface FDItem {
  id: string;
  name: string;
  principal: number;
  interestRate: number;
  tenureYears: number;
  compounding: CompoundingFrequency;
  isSeniorCitizen: boolean;
}

export interface FDYearPoint {
  year: number;
  deposit: number;
  interestThisYear: number;
  cumulativeInterest: number;
  totalValue: number;
}

export interface FDItemResult {
  id: string;
  name: string;
  principal: number;
  interestRate: number;
  effectiveRatePercent: number;
  tenureYears: number;
  compounding: CompoundingFrequency;
  isSeniorCitizen: boolean;
  apyPercent: number;
  maturityDateLabel: string;
  totalInterest: number;
  maturityValue: number;
  principalPercent: number;
  interestPercent: number;
  seniorBonusInterest: number;
  baselineYearlyValues?: number[];
  yearlySchedule: FDYearPoint[];
}

export interface CombinedFDResult {
  items: FDItemResult[];
  totalPrincipal: number;
  totalInterest: number;
  totalMaturityValue: number;
  principalPercent: number;
  interestPercent: number;
  weightedAvgYield: number;
  maxTenureYears: number;
  finalMaturityDateLabel: string;
  hasSeniorCitizen: boolean;
  combinedBaselineValues?: number[];
  yearlySchedule: FDYearPoint[];
}

export const COMPOUNDING_FREQUENCY_MAP: Record<CompoundingFrequency, number> = {
  monthly: 12,
  quarterly: 4,
  "half-yearly": 2,
  yearly: 1,
};

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatMaturityDate(
  tenureYears: number,
  referenceDate?: Date
): string {
  const base = referenceDate ?? new Date();
  const safeMonths = Math.max(1, Math.round(Math.max(0, tenureYears) * 12));
  const totalMonthIndex = base.getFullYear() * 12 + base.getMonth() + safeMonths;
  const targetYear = Math.floor(totalMonthIndex / 12);
  const targetMonth = ((totalMonthIndex % 12) + 12) % 12;
  return `${SHORT_MONTHS[targetMonth] ?? "Jan"} ${targetYear}`;
}

interface FDCoreScheduleResult {
  maturityValue: number;
  totalInterest: number;
  apyPercent: number;
  yearlySchedule: FDYearPoint[];
}

function computeFDSchedule(params: {
  principal: number;
  effectiveRatePercent: number;
  tenureYears: number;
  compounding: CompoundingFrequency;
}): FDCoreScheduleResult {
  const { principal, effectiveRatePercent, tenureYears, compounding } = params;
  const n = COMPOUNDING_FREQUENCY_MAP[compounding] ?? 4;
  const r = Math.max(0, effectiveRatePercent) / 100;
  const t = Math.max(0, tenureYears);
  const roundedPrincipal = Math.round(principal);

  const apyPercent =
    r <= 0 ? 0 : Number(((Math.pow(1 + r / n, n) - 1) * 100).toFixed(2));

  const totalRows = Math.max(1, Math.ceil(t > 0 ? t : 1));
  const yearlySchedule: FDYearPoint[] = [];
  let prevTotalRounded = roundedPrincipal;

  for (let year = 1; year <= totalRows; year += 1) {
    const elapsed = t <= 0 ? 0 : Math.min(year, t);
    const closingBalance =
      r <= 0 || elapsed <= 0
        ? principal
        : principal * Math.pow(1 + r / n, n * elapsed);

    const roundedTotal = Math.round(closingBalance);
    const cumulativeInterest = Math.max(0, roundedTotal - roundedPrincipal);
    const interestThisYear = Math.max(0, roundedTotal - prevTotalRounded);

    yearlySchedule.push({
      year: t > 0 ? elapsed : 1,
      deposit: roundedPrincipal,
      interestThisYear,
      cumulativeInterest,
      totalValue: roundedTotal,
    });

    prevTotalRounded = roundedTotal;
  }

  const finalPoint = yearlySchedule[yearlySchedule.length - 1];
  const maturityValue = finalPoint ? finalPoint.totalValue : roundedPrincipal;
  const totalInterest = Math.max(0, maturityValue - roundedPrincipal);

  return {
    maturityValue,
    totalInterest,
    apyPercent,
    yearlySchedule,
  };
}

/**
 * Calculates Indian Fixed Deposit maturity, quarterly/monthly/half-yearly/yearly
 * compounding yield (APY%), senior citizen +0.5% bonus delta, and yearly growth schedule.
 */
export function calculateFD(
  input: FDItem,
  fallbackIndex = 0,
  referenceDate?: Date
): FDItemResult {
  const safeName = input.name.trim() || `Fixed Deposit ${fallbackIndex + 1}`;
  const principal = Math.max(
    0,
    Number.isFinite(input.principal) ? input.principal : 0
  );
  const interestRate = Math.max(
    0,
    Number.isFinite(input.interestRate) ? input.interestRate : 0
  );
  const tenureYears = Math.max(
    0,
    Number.isFinite(input.tenureYears) ? input.tenureYears : 0
  );
  const compounding: CompoundingFrequency =
    input.compounding in COMPOUNDING_FREQUENCY_MAP
      ? input.compounding
      : "quarterly";
  const isSeniorCitizen = Boolean(input.isSeniorCitizen);

  const effectiveRatePercent = interestRate + (isSeniorCitizen ? 0.5 : 0);

  const core = computeFDSchedule({
    principal,
    effectiveRatePercent,
    tenureYears,
    compounding,
  });

  let seniorBonusInterest = 0;
  let baselineYearlyValues: number[] | undefined;

  if (isSeniorCitizen) {
    const baseline = computeFDSchedule({
      principal,
      effectiveRatePercent: interestRate,
      tenureYears,
      compounding,
    });
    seniorBonusInterest = Math.max(0, core.maturityValue - baseline.maturityValue);
    baselineYearlyValues = baseline.yearlySchedule.map((row) => row.totalValue);
  }

  const roundedPrincipal = Math.round(principal);
  const interestPercent =
    core.maturityValue > 0
      ? Math.round((core.totalInterest / core.maturityValue) * 100)
      : 0;
  const principalPercent = core.maturityValue > 0 ? 100 - interestPercent : 100;

  return {
    id: input.id,
    name: safeName,
    principal: roundedPrincipal,
    interestRate,
    effectiveRatePercent,
    tenureYears,
    compounding,
    isSeniorCitizen,
    apyPercent: core.apyPercent,
    maturityDateLabel: formatMaturityDate(tenureYears, referenceDate),
    totalInterest: core.totalInterest,
    maturityValue: core.maturityValue,
    principalPercent,
    interestPercent,
    seniorBonusInterest,
    baselineYearlyValues,
    yearlySchedule: core.yearlySchedule,
  };
}

/**
 * Aggregates multiple FDs across mismatched tenures, carrying forward matured FDs'
 * final totalValue & cumulativeInterest so the combined curve never drops.
 */
export function calculateCombinedFDs(
  inputs: FDItem[],
  referenceDate?: Date
): CombinedFDResult {
  const items = inputs.map((item, idx) =>
    calculateFD(item, idx, referenceDate)
  );

  const totalPrincipal = Math.round(
    items.reduce((sum, item) => sum + item.principal, 0)
  );
  const totalInterest = Math.round(
    items.reduce((sum, item) => sum + item.totalInterest, 0)
  );
  const totalMaturityValue = totalPrincipal + totalInterest;

  const interestPercent =
    totalMaturityValue > 0
      ? Math.round((totalInterest / totalMaturityValue) * 100)
      : 0;
  const principalPercent = totalMaturityValue > 0 ? 100 - interestPercent : 100;

  const weightedAvgYield =
    totalPrincipal > 0
      ? Number(
          (
            items.reduce(
              (sum, item) => sum + item.apyPercent * item.principal,
              0
            ) / totalPrincipal
          ).toFixed(2)
        )
      : 0;

  const maxTenureYears =
    items.length > 0
      ? Math.max(...items.map((item) => item.tenureYears))
      : 0;
  const maxRows =
    items.length > 0
      ? Math.max(...items.map((item) => item.yearlySchedule.length))
      : 0;

  const hasSeniorCitizen = items.some((item) => item.isSeniorCitizen);

  const yearlySchedule: FDYearPoint[] = [];
  const combinedBaselineValues: number[] | undefined = hasSeniorCitizen
    ? []
    : undefined;

  for (let year = 1; year <= maxRows; year += 1) {
    let depositSum = 0;
    let interestThisYearSum = 0;
    let cumInterestSum = 0;
    let totalValueSum = 0;
    let baselineValueSum = 0;

    for (const item of items) {
      const idx = Math.min(year - 1, item.yearlySchedule.length - 1);
      const point = item.yearlySchedule[idx];
      if (!point) continue;

      depositSum += point.deposit;
      if (year <= item.yearlySchedule.length) {
        interestThisYearSum += point.interestThisYear;
      }
      cumInterestSum += point.cumulativeInterest;
      totalValueSum += point.totalValue;

      if (hasSeniorCitizen) {
        const baseVal =
          item.isSeniorCitizen && item.baselineYearlyValues
            ? (item.baselineYearlyValues[idx] ?? point.totalValue)
            : point.totalValue;
        baselineValueSum += baseVal;
      }
    }

    yearlySchedule.push({
      year,
      deposit: Math.round(depositSum),
      interestThisYear: Math.round(interestThisYearSum),
      cumulativeInterest: Math.round(cumInterestSum),
      totalValue: Math.round(totalValueSum),
    });

    if (combinedBaselineValues) {
      combinedBaselineValues.push(Math.round(baselineValueSum));
    }
  }

  return {
    items,
    totalPrincipal,
    totalInterest,
    totalMaturityValue,
    principalPercent,
    interestPercent,
    weightedAvgYield,
    maxTenureYears,
    finalMaturityDateLabel: formatMaturityDate(maxTenureYears, referenceDate),
    hasSeniorCitizen,
    combinedBaselineValues,
    yearlySchedule,
  };
}
