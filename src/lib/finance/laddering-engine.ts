import Decimal from "decimal.js";
import { calculateSingleFD } from "@/lib/finance/fd-engine";
import type {
  FDLadderResult,
  LadderMaturityTimelinePoint,
  LadderRungResult,
} from "@/lib/finance/types";
import type { FDLadderInput } from "@/lib/schemas/laddering-schema";

const FinanceDecimal = Decimal.clone({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

function d(value: number | string | Decimal): Decimal {
  return new FinanceDecimal(value);
}

function roundMoney(value: Decimal): number {
  return value.toDecimalPlaces(2, FinanceDecimal.ROUND_HALF_UP).toNumber();
}

function roundRate(value: Decimal): number {
  return value.toDecimalPlaces(2, FinanceDecimal.ROUND_HALF_UP).toNumber();
}

function formatYearLabel(years: number): string {
  if (Number.isInteger(years)) {
    return `Year ${years}`;
  }
  return `Year ${Number(years.toFixed(2))}`;
}

function allocateRungPrincipals(input: FDLadderInput): number[] {
  if (input.allocationMode === "custom") {
    return input.rungs.map((rung) =>
      roundMoney(d(rung.customAmount ?? 0))
    );
  }

  const totalDecimal = roundMoney(d(input.totalInvestment));
  const totalDec = d(totalDecimal);
  const count = input.rungs.length;
  const baseShare = totalDec
    .div(count)
    .toDecimalPlaces(2, FinanceDecimal.ROUND_DOWN);

  const allocations: number[] = [];
  let allocatedSoFar = d(0);

  for (let i = 0; i < count; i += 1) {
    if (i === count - 1) {
      allocations.push(roundMoney(totalDec.minus(allocatedSoFar)));
    } else {
      const share = roundMoney(baseShare);
      allocations.push(share);
      allocatedSoFar = allocatedSoFar.plus(share);
    }
  }

  return allocations;
}

/**
 * Calculates a complete Fixed Deposit Ladder plan, optional auto-reinvestment,
 * maturity liquidity timeline, and single lump-sum comparison.
 */
export function calculateFDLadder(input: FDLadderInput): FDLadderResult {
  const principals = allocateRungPrincipals(input);

  // Longest rung determines the ladder horizon and reinvestment / lump-sum benchmark rate.
  const longestRung = input.rungs.reduce((best, current) => {
    if (current.tenureYears > best.tenureYears) return current;
    if (
      current.tenureYears === best.tenureYears &&
      current.annualRate > best.annualRate
    ) {
      return current;
    }
    return best;
  }, input.rungs[0]);

  const horizonYears = longestRung.tenureYears;
  const benchmarkRate = longestRung.annualRate;

  const rungResults: LadderRungResult[] = input.rungs.map((rung, idx) => {
    const principal = principals[idx];
    const label = `Rung #${rung.rungNumber}`;

    const initialCalc = calculateSingleFD({
      id: `ladder-rung-${rung.rungNumber}`,
      name: label,
      principal,
      annualRate: rung.annualRate,
      duration: rung.tenureYears,
      durationUnit: "years",
      interestType: input.interestType,
      compoundingFrequency: input.compoundingFrequency,
      payoutFrequency: input.compoundingFrequency,
    });

    const initialInterest = initialCalc.totalInterest;
    const initialMaturityAmount = initialCalc.maturityAmount;

    const remainingYearsDec = d(horizonYears).minus(rung.tenureYears);
    const reinvestedYears =
      input.reinvestOnMaturity && remainingYearsDec.gt(0)
        ? remainingYearsDec.toDecimalPlaces(4, FinanceDecimal.ROUND_HALF_UP).toNumber()
        : 0;

    let reinvestmentInterest = 0;

    if (reinvestedYears > 0) {
      const reinvestCalc = calculateSingleFD({
        id: `ladder-rung-${rung.rungNumber}-reinvest`,
        name: `${label} (Reinvested)`,
        principal: initialMaturityAmount,
        annualRate: benchmarkRate,
        duration: reinvestedYears,
        durationUnit: "years",
        interestType: input.interestType,
        compoundingFrequency: input.compoundingFrequency,
        payoutFrequency: input.compoundingFrequency,
      });

      reinvestmentInterest = reinvestCalc.totalInterest;
    }

    const totalRungInterest = d(initialInterest).plus(reinvestmentInterest);
    const finalValue = roundMoney(d(principal).plus(totalRungInterest));
    const maturityYear = input.reinvestOnMaturity
      ? horizonYears
      : rung.tenureYears;

    // Effective annualized yield over the rung's active strategy.
    let effectiveAnnualYield = initialCalc.effectiveAnnualYield;
    if (input.reinvestOnMaturity && reinvestedYears > 0 && principal > 0) {
      effectiveAnnualYield =
        input.interestType === "cumulative"
          ? roundRate(
              d(finalValue)
                .div(principal)
                .pow(d(1).div(horizonYears))
                .minus(1)
                .mul(100)
            )
          : roundRate(
              totalRungInterest.div(principal).div(horizonYears).mul(100)
            );
    }

    return {
      rungNumber: rung.rungNumber,
      label,
      principal,
      tenureYears: rung.tenureYears,
      annualRate: rung.annualRate,
      maturityYear,
      initialInterest,
      initialMaturityAmount: initialCalc.totalValueReceived,
      reinvestedYears,
      reinvestmentInterest,
      finalValue,
      effectiveAnnualYield,
    };
  });

  // Aggregate portfolio summary
  const totalPrincipalDec = rungResults.reduce(
    (sum, r) => sum.plus(r.principal),
    d(0)
  );
  const totalInterestDec = rungResults.reduce(
    (sum, r) => sum.plus(r.initialInterest).plus(r.reinvestmentInterest),
    d(0)
  );
  const totalFinalValueDec = rungResults.reduce(
    (sum, r) => sum.plus(r.finalValue),
    d(0)
  );
  const weightedRateNumerator = rungResults.reduce(
    (sum, r) => sum.plus(d(r.principal).mul(r.annualRate)),
    d(0)
  );

  const totalPrincipal = roundMoney(totalPrincipalDec);
  const totalInterest = roundMoney(totalInterestDec);
  const totalFinalValue = roundMoney(totalFinalValueDec);
  const weightedAverageRate = totalPrincipalDec.gt(0)
    ? roundRate(weightedRateNumerator.div(totalPrincipalDec))
    : 0;
  const overallReturnPercent = totalPrincipalDec.gt(0)
    ? roundRate(totalInterestDec.div(totalPrincipalDec).mul(100))
    : 0;

  // Group maturity timeline by maturityYear
  const timelineMap = new Map<
    number,
    {
      principalDec: Decimal;
      interestDec: Decimal;
      totalDec: Decimal;
      rungLabels: string[];
    }
  >();

  for (const rung of rungResults) {
    const existing = timelineMap.get(rung.maturityYear);
    const rungInterestDec = d(rung.initialInterest).plus(
      rung.reinvestmentInterest
    );

    if (existing) {
      existing.principalDec = existing.principalDec.plus(rung.principal);
      existing.interestDec = existing.interestDec.plus(rungInterestDec);
      existing.totalDec = existing.totalDec.plus(rung.finalValue);
      existing.rungLabels.push(rung.label);
    } else {
      timelineMap.set(rung.maturityYear, {
        principalDec: d(rung.principal),
        interestDec: rungInterestDec,
        totalDec: d(rung.finalValue),
        rungLabels: [rung.label],
      });
    }
  }

  const maturityTimeline: LadderMaturityTimelinePoint[] = Array.from(
    timelineMap.entries()
  )
    .sort(([yearA], [yearB]) => yearA - yearB)
    .map(([maturityYear, group]) => ({
      maturityYear,
      yearLabel: formatYearLabel(maturityYear),
      principalMaturing: roundMoney(group.principalDec),
      interestMaturing: roundMoney(group.interestDec),
      totalMaturing: roundMoney(group.totalDec),
      rungLabels: group.rungLabels,
    }));

  const liquidityEventsCount = maturityTimeline.length;
  const averageLiquidityPerEvent =
    liquidityEventsCount > 0
      ? roundMoney(totalFinalValueDec.div(liquidityEventsCount))
      : 0;

  // Lump-sum comparison at longest rung tenure & rate
  const lumpSumCalc = calculateSingleFD({
    id: "ladder-lump-sum-benchmark",
    name: "Single Lump-Sum FD",
    principal: totalPrincipal,
    annualRate: benchmarkRate,
    duration: horizonYears,
    durationUnit: "years",
    interestType: input.interestType,
    compoundingFrequency: input.compoundingFrequency,
    payoutFrequency: input.compoundingFrequency,
  });

  const interestDifferenceDec = totalInterestDec.minus(
    lumpSumCalc.totalInterest
  );
  const differencePercent =
    lumpSumCalc.totalInterest > 0
      ? roundRate(
          interestDifferenceDec.div(lumpSumCalc.totalInterest).mul(100)
        )
      : 0;

  return {
    rungs: rungResults,
    summary: {
      totalPrincipal,
      totalInterest,
      totalFinalValue,
      weightedAverageRate,
      overallReturnPercent,
      horizonYears,
      liquidityEventsCount,
      averageLiquidityPerEvent,
    },
    lumpSumComparison: {
      lumpSumTenureYears: horizonYears,
      lumpSumRate: benchmarkRate,
      lumpSumMaturityValue: lumpSumCalc.totalValueReceived,
      lumpSumInterest: lumpSumCalc.totalInterest,
      interestDifference: roundMoney(interestDifferenceDec),
      differencePercent,
    },
    maturityTimeline,
    reinvestOnMaturity: input.reinvestOnMaturity,
  };
}
