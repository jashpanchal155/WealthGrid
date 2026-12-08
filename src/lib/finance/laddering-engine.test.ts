import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import { calculateFDLadder } from "@/lib/finance/laddering-engine";
import {
  buildDefaultRungs,
  createDefaultLadderInput,
  fdLadderSchema,
  type FDLadderInput,
} from "@/lib/schemas/laddering-schema";

describe("FD Laddering Engine (Decimal.js)", () => {
  it("calculates a 5-rung equal ladder (₹5,00,000 across 1Y–5Y) in Cash-Out mode", () => {
    const input = createDefaultLadderInput();
    const result = calculateFDLadder(input);

    expect(result.rungs).toHaveLength(5);
    expect(result.summary.totalPrincipal).toBe(500000);
    expect(result.summary.horizonYears).toBe(5);
    expect(result.summary.liquidityEventsCount).toBe(5);

    result.rungs.forEach((rung, idx) => {
      expect(rung.principal).toBe(100000);
      expect(rung.tenureYears).toBe(idx + 1);
      expect(rung.maturityYear).toBe(idx + 1);
      expect(rung.reinvestedYears).toBe(0);
      expect(rung.reinvestmentInterest).toBe(0);
      expect(rung.finalValue).toBe(rung.initialMaturityAmount);
    });

    expect(result.maturityTimeline).toHaveLength(5);
    expect(result.maturityTimeline.map((m) => m.yearLabel)).toEqual([
      "Year 1",
      "Year 2",
      "Year 3",
      "Year 4",
      "Year 5",
    ]);

    const timelineTotal = result.maturityTimeline.reduce(
      (sum, m) => sum.plus(m.totalMaturing),
      new Decimal(0)
    );
    expect(timelineTotal.toNumber()).toBe(result.summary.totalFinalValue);

    // Lump-sum at 5Y @ 7.50% beats cash-out ladder in total interest because shorter rungs earn less and aren't reinvested
    expect(result.lumpSumComparison.lumpSumTenureYears).toBe(5);
    expect(result.lumpSumComparison.lumpSumRate).toBe(7.5);
    expect(result.lumpSumComparison.lumpSumInterest).toBeGreaterThan(
      result.summary.totalInterest
    );
    expect(result.lumpSumComparison.interestDifference).toBe(
      new Decimal(result.summary.totalInterest)
        .minus(result.lumpSumComparison.lumpSumInterest)
        .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
        .toNumber()
    );
  });

  it("allocates non-divisible principals cleanly so the sum equals totalInvestment to the paisa", () => {
    const input: FDLadderInput = {
      totalInvestment: 100000,
      numberOfRungs: 3,
      staggerIntervalYears: 1,
      allocationMode: "equal",
      interestType: "cumulative",
      compoundingFrequency: "quarterly",
      reinvestOnMaturity: false,
      rungs: buildDefaultRungs(3, 1, 100000),
    };

    const result = calculateFDLadder(input);

    expect(result.rungs[0].principal).toBe(33333.33);
    expect(result.rungs[1].principal).toBe(33333.33);
    expect(result.rungs[2].principal).toBe(33333.34);

    const sumPrincipals = result.rungs.reduce(
      (sum, r) => sum.plus(r.principal),
      new Decimal(0)
    );
    expect(sumPrincipals.toNumber()).toBe(100000);
    expect(result.summary.totalPrincipal).toBe(100000);
  });

  it("computes Reinvest-on-Maturity mode with strictly higher final value than Cash-Out mode", () => {
    const cashOutInput = createDefaultLadderInput();
    const reinvestInput: FDLadderInput = {
      ...cashOutInput,
      reinvestOnMaturity: true,
    };

    const cashOut = calculateFDLadder(cashOutInput);
    const reinvest = calculateFDLadder(reinvestInput);

    expect(reinvest.summary.totalFinalValue).toBeGreaterThan(
      cashOut.summary.totalFinalValue
    );
    expect(reinvest.summary.totalInterest).toBeGreaterThan(
      cashOut.summary.totalInterest
    );

    // Rungs 1..4 reinvest for remaining years; Rung 5 has 0 reinvestedYears
    expect(reinvest.rungs[0].reinvestedYears).toBe(4);
    expect(reinvest.rungs[0].reinvestmentInterest).toBeGreaterThan(0);
    expect(reinvest.rungs[3].reinvestedYears).toBe(1);
    expect(reinvest.rungs[4].reinvestedYears).toBe(0);
    expect(reinvest.rungs[4].reinvestmentInterest).toBe(0);

    // All proceeds unlock at the 5-year horizon in Auto-Reinvest mode
    expect(reinvest.summary.liquidityEventsCount).toBe(1);
    expect(reinvest.maturityTimeline).toHaveLength(1);
    expect(reinvest.maturityTimeline[0].yearLabel).toBe("Year 5");
    expect(reinvest.maturityTimeline[0].totalMaturing).toBe(
      reinvest.summary.totalFinalValue
    );
  });

  it("supports custom allocation mode and validates custom sum tolerance", () => {
    const customInput: FDLadderInput = {
      totalInvestment: 500000,
      numberOfRungs: 3,
      staggerIntervalYears: 1,
      allocationMode: "custom",
      interestType: "cumulative",
      compoundingFrequency: "quarterly",
      reinvestOnMaturity: false,
      rungs: [
        { rungNumber: 1, tenureYears: 1, annualRate: 6.8, customAmount: 100000 },
        { rungNumber: 2, tenureYears: 2, annualRate: 7.0, customAmount: 150000 },
        { rungNumber: 3, tenureYears: 3, annualRate: 7.5, customAmount: 250000 },
      ],
    };

    const parsed = fdLadderSchema.safeParse(customInput);
    expect(parsed.success).toBe(true);

    const result = calculateFDLadder(customInput);
    expect(result.summary.totalPrincipal).toBe(500000);
    expect(result.rungs.map((r) => r.principal)).toEqual([
      100000, 150000, 250000,
    ]);
    // Weighted avg = (100k*6.8 + 150k*7.0 + 250k*7.5) / 500k = 7.21%
    expect(result.summary.weightedAverageRate).toBe(7.21);

    // Mismatched custom sum fails Zod validation
    const invalidCustom = {
      ...customInput,
      rungs: [
        { rungNumber: 1, tenureYears: 1, annualRate: 6.8, customAmount: 100000 },
        { rungNumber: 2, tenureYears: 2, annualRate: 7.0, customAmount: 150000 },
        { rungNumber: 3, tenureYears: 3, annualRate: 7.5, customAmount: 200000 },
      ],
    };
    const invalidParsed = fdLadderSchema.safeParse(invalidCustom);
    expect(invalidParsed.success).toBe(false);
  });
});
