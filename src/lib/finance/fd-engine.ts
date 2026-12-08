import Decimal from "decimal.js";
import type { FDEntryInput, FrequencyOption } from "@/lib/schemas/fd-schema";
import type {
  FDCalculationResult,
  GrowthSchedulePoint,
  PortfolioCalculationResult,
} from "@/lib/finance/types";

const FinanceDecimal = Decimal.clone({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

const FREQUENCY_MAP: Record<FrequencyOption, number> = {
  monthly: 12,
  quarterly: 4,
  "half-yearly": 2,
  annually: 1,
};

function d(value: number | string | Decimal): Decimal {
  return new FinanceDecimal(value);
}

function roundMoney(value: Decimal): number {
  return value.toDecimalPlaces(2, FinanceDecimal.ROUND_HALF_UP).toNumber();
}

function roundRate(value: Decimal): number {
  return value.toDecimalPlaces(2, FinanceDecimal.ROUND_HALF_UP).toNumber();
}

function roundYears(value: Decimal): number {
  return value.toDecimalPlaces(4, FinanceDecimal.ROUND_HALF_UP).toNumber();
}

function buildScheduleCheckpoints(
  entry: FDEntryInput,
  tenureYears: Decimal
): Array<{ elapsed: Decimal; label: string }> {
  const fullYears = tenureYears.floor().toNumber();
  const checkpoints: Array<{ elapsed: Decimal; label: string }> = [];

  for (let yr = 1; yr <= fullYears; yr += 1) {
    checkpoints.push({
      elapsed: d(yr),
      label: `Year ${yr}`,
    });
  }

  if (tenureYears.gt(fullYears)) {
    const label =
      entry.durationUnit === "months"
        ? `${entry.duration} Mos`
        : `${tenureYears.toDecimalPlaces(2, FinanceDecimal.ROUND_HALF_UP).toString()} Yrs`;

    checkpoints.push({
      elapsed: tenureYears,
      label,
    });
  }

  return checkpoints;
}

/**
 * Calculates maturity value, interest, effective yield, and schedule for a single FD.
 */
export function calculateSingleFD(entry: FDEntryInput): FDCalculationResult {
  const principalDecimal = d(entry.principal);
  const annualRateDecimal = d(entry.annualRate);
  const rateDecimal = annualRateDecimal.div(100);
  const tenureYearsDecimal =
    entry.durationUnit === "months" ? d(entry.duration).div(12) : d(entry.duration);

  const checkpoints = buildScheduleCheckpoints(entry, tenureYearsDecimal);
  const displayName = entry.name?.trim() || "Fixed Deposit";

  if (entry.interestType === "cumulative") {
    const n = d(FREQUENCY_MAP[entry.compoundingFrequency]);
    const periodRateFactor = d(1).plus(rateDecimal.div(n));

    const maturityDecimal = principalDecimal.mul(
      periodRateFactor.pow(n.mul(tenureYearsDecimal))
    );
    const totalInterestDecimal = maturityDecimal.minus(principalDecimal);
    const effectiveYieldDecimal = periodRateFactor.pow(n).minus(1).mul(100);

    let prevClosing = principalDecimal;
    const schedule: GrowthSchedulePoint[] = checkpoints.map((point) => {
      const closingDecimal = principalDecimal.mul(
        periodRateFactor.pow(n.mul(point.elapsed))
      );
      const interestEarnedDecimal = closingDecimal.minus(prevClosing);
      const cumulativeInterestDecimal = closingDecimal.minus(principalDecimal);

      const row: GrowthSchedulePoint = {
        periodLabel: point.label,
        elapsedYears: roundYears(point.elapsed),
        openingBalance: roundMoney(prevClosing),
        interestEarned: roundMoney(interestEarnedDecimal),
        cumulativeInterest: roundMoney(cumulativeInterestDecimal),
        closingBalance: roundMoney(closingDecimal),
      };

      prevClosing = closingDecimal;
      return row;
    });

    const maturityAmount = roundMoney(maturityDecimal);

    return {
      id: entry.id,
      name: displayName,
      input: entry,
      tenureYears: roundYears(tenureYearsDecimal),
      principal: roundMoney(principalDecimal),
      totalInterest: roundMoney(totalInterestDecimal),
      maturityAmount,
      totalValueReceived: maturityAmount,
      effectiveAnnualYield: roundRate(effectiveYieldDecimal),
      periodicPayout: null,
      payoutCount: null,
      schedule,
    };
  }

  // Non-cumulative (Simple Interest with periodic payout)
  const m = d(FREQUENCY_MAP[entry.payoutFrequency]);
  const totalInterestDecimal = principalDecimal
    .mul(rateDecimal)
    .mul(tenureYearsDecimal);
  const totalValueReceivedDecimal = principalDecimal.plus(totalInterestDecimal);

  const rawPeriodicPayout = principalDecimal.mul(rateDecimal).div(m);
  const periodicPayoutDecimal = rawPeriodicPayout.gt(totalInterestDecimal)
    ? totalInterestDecimal
    : rawPeriodicPayout;
  const payoutCount = m
    .mul(tenureYearsDecimal)
    .toDecimalPlaces(2, FinanceDecimal.ROUND_HALF_UP)
    .toNumber();

  let prevCumulativeInterest = d(0);
  const principalRounded = roundMoney(principalDecimal);
  const schedule: GrowthSchedulePoint[] = checkpoints.map((point) => {
    const cumulativeInterestDecimal = principalDecimal
      .mul(rateDecimal)
      .mul(point.elapsed);
    const interestEarnedDecimal =
      cumulativeInterestDecimal.minus(prevCumulativeInterest);

    const row: GrowthSchedulePoint = {
      periodLabel: point.label,
      elapsedYears: roundYears(point.elapsed),
      openingBalance: principalRounded,
      interestEarned: roundMoney(interestEarnedDecimal),
      cumulativeInterest: roundMoney(cumulativeInterestDecimal),
      closingBalance: principalRounded,
    };

    prevCumulativeInterest = cumulativeInterestDecimal;
    return row;
  });

  return {
    id: entry.id,
    name: displayName,
    input: entry,
    tenureYears: roundYears(tenureYearsDecimal),
    principal: principalRounded,
    totalInterest: roundMoney(totalInterestDecimal),
    maturityAmount: principalRounded,
    totalValueReceived: roundMoney(totalValueReceivedDecimal),
    effectiveAnnualYield: roundRate(annualRateDecimal),
    periodicPayout: roundMoney(periodicPayoutDecimal),
    payoutCount,
    schedule,
  };
}

/**
 * Calculates results for all FDs and aggregates portfolio-level totals.
 */
export function calculateIndependentPortfolio(
  entries: FDEntryInput[]
): PortfolioCalculationResult {
  const results = entries.map(calculateSingleFD);

  const totalPrincipalDecimal = results.reduce(
    (sum, item) => sum.plus(item.principal),
    d(0)
  );
  const totalInterestDecimal = results.reduce(
    (sum, item) => sum.plus(item.totalInterest),
    d(0)
  );
  const totalMaturityDecimal = results.reduce(
    (sum, item) => sum.plus(item.totalValueReceived),
    d(0)
  );
  const weightedRateNumerator = results.reduce(
    (sum, item) => sum.plus(d(item.principal).mul(item.input.annualRate)),
    d(0)
  );

  const weightedAverageRate = totalPrincipalDecimal.gt(0)
    ? roundRate(weightedRateNumerator.div(totalPrincipalDecimal))
    : 0;

  const overallReturnPercent = totalPrincipalDecimal.gt(0)
    ? roundRate(totalInterestDecimal.div(totalPrincipalDecimal).mul(100))
    : 0;

  return {
    results,
    summary: {
      fdCount: results.length,
      totalPrincipal: roundMoney(totalPrincipalDecimal),
      totalInterest: roundMoney(totalInterestDecimal),
      totalMaturityValue: roundMoney(totalMaturityDecimal),
      weightedAverageRate,
      overallReturnPercent,
    },
  };
}
