import Decimal from "decimal.js";

const SipDecimal = Decimal.clone({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export interface SipItemInput {
  id: string;
  name: string;
  monthlyInvestment: number;
  expectedAnnualReturn: number;
  tenureYears: number;
  stepUpEnabled?: boolean;
  stepUpAmount?: number;
}

export interface SipYearPoint {
  year: number;
  invested: number;
  returns: number;
  totalValue: number;
}

export interface SipItemResult {
  id: string;
  name: string;
  monthlyInvestment: number;
  expectedAnnualReturn: number;
  tenureYears: number;
  stepUpEnabled: boolean;
  stepUpAmount: number;
  totalInvested: number;
  estimatedReturns: number;
  maturityValue: number;
  yearlyBreakdown: SipYearPoint[];
}

export interface SipPortfolioResult {
  items: SipItemResult[];
  totalInvested: number;
  estimatedReturns: number;
  totalMaturityValue: number;
  maxTenureYears: number;
  combinedYearlyBreakdown: SipYearPoint[];
}

function d(value: number | string | Decimal): Decimal {
  return new SipDecimal(value);
}

function roundRupee(value: Decimal): number {
  return value.toDecimalPlaces(0, SipDecimal.ROUND_HALF_UP).toNumber();
}

/**
 * Calculates a single SIP using standard Indian Mutual Fund beginning-of-month
 * compounding and optional fixed annual rupee step-up (applied from Year 2 onward).
 */
export function calculateSingleSip(
  input: SipItemInput,
  fallbackIndex = 0
): SipItemResult {
  const safeName = input.name.trim() || `SIP ${fallbackIndex + 1}`;
  const tenureYears = Math.max(1, Math.trunc(input.tenureYears));
  const stepUpEnabled = Boolean(input.stepUpEnabled);
  const rawStepUp = input.stepUpAmount;
  const stepUpAmount =
    stepUpEnabled && typeof rawStepUp === "number" && Number.isFinite(rawStepUp)
      ? Math.max(0, rawStepUp)
      : 0;

  const monthlyRate =
    input.expectedAnnualReturn > 0
      ? d(input.expectedAnnualReturn).div(12).div(100)
      : d(0);
  const growthFactor = d(1).plus(monthlyRate);
  const baseInstallment = d(input.monthlyInvestment);
  const annualIncrement = d(stepUpAmount);

  let runningInvested = d(0);
  let runningBalance = d(0);

  const yearlyBreakdown: SipYearPoint[] = [];

  for (let year = 1; year <= tenureYears; year += 1) {
    const currentInstallment =
      year > 1 && stepUpEnabled && stepUpAmount > 0
        ? baseInstallment.plus(annualIncrement.mul(year - 1))
        : baseInstallment;

    for (let month = 1; month <= 12; month += 1) {
      runningInvested = runningInvested.plus(currentInstallment);
      runningBalance = runningBalance.plus(currentInstallment).mul(growthFactor);
    }

    const investedRounded = roundRupee(runningInvested);
    const totalValueRounded = roundRupee(runningBalance);
    const returnsRounded = Math.max(0, totalValueRounded - investedRounded);

    yearlyBreakdown.push({
      year,
      invested: investedRounded,
      returns: returnsRounded,
      totalValue: totalValueRounded,
    });
  }

  const finalPoint = yearlyBreakdown[yearlyBreakdown.length - 1] ?? {
    year: tenureYears,
    invested: 0,
    returns: 0,
    totalValue: 0,
  };

  return {
    id: input.id,
    name: safeName,
    monthlyInvestment: input.monthlyInvestment,
    expectedAnnualReturn: input.expectedAnnualReturn,
    tenureYears,
    stepUpEnabled,
    stepUpAmount,
    totalInvested: finalPoint.invested,
    estimatedReturns: finalPoint.returns,
    maturityValue: finalPoint.totalValue,
    yearlyBreakdown,
  };
}

/**
 * Calculates a multi-SIP portfolio and aggregates yearly balances across
 * mismatched tenures (carrying forward matured funds' final balances).
 */
export function calculateSipPortfolio(
  inputs: SipItemInput[]
): SipPortfolioResult {
  const items = inputs.map((item, idx) => calculateSingleSip(item, idx));

  const maxTenureYears =
    items.length > 0
      ? Math.max(...items.map((item) => item.tenureYears))
      : 0;

  const combinedYearlyBreakdown: SipYearPoint[] = [];

  for (let year = 1; year <= maxTenureYears; year += 1) {
    let yearInvestedDec = d(0);
    let yearReturnsDec = d(0);
    let yearTotalValueDec = d(0);

    for (const item of items) {
      const point =
        year <= item.tenureYears
          ? item.yearlyBreakdown[year - 1]
          : item.yearlyBreakdown[item.yearlyBreakdown.length - 1];

      if (point) {
        yearInvestedDec = yearInvestedDec.plus(point.invested);
        yearReturnsDec = yearReturnsDec.plus(point.returns);
        yearTotalValueDec = yearTotalValueDec.plus(point.totalValue);
      }
    }

    combinedYearlyBreakdown.push({
      year,
      invested: roundRupee(yearInvestedDec),
      returns: roundRupee(yearReturnsDec),
      totalValue: roundRupee(yearTotalValueDec),
    });
  }

  const totalInvested = roundRupee(
    items.reduce((sum, item) => sum.plus(item.totalInvested), d(0))
  );
  const estimatedReturns = roundRupee(
    items.reduce((sum, item) => sum.plus(item.estimatedReturns), d(0))
  );
  const totalMaturityValue = roundRupee(
    items.reduce((sum, item) => sum.plus(item.maturityValue), d(0))
  );

  return {
    items,
    totalInvested,
    estimatedReturns,
    totalMaturityValue,
    maxTenureYears,
    combinedYearlyBreakdown,
  };
}
