import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import {
  calculateIndependentPortfolio,
  calculateSingleFD,
} from "@/lib/finance/fd-engine";
import type { FDEntryInput } from "@/lib/schemas/fd-schema";

function makeEntry(overrides: Partial<FDEntryInput> = {}): FDEntryInput {
  return {
    id: "fd-test-1",
    name: "Test FD",
    principal: 100000,
    annualRate: 7.25,
    duration: 3,
    durationUnit: "years",
    interestType: "cumulative",
    compoundingFrequency: "quarterly",
    payoutFrequency: "quarterly",
    ...overrides,
  };
}

describe("FD Calculation Engine (Decimal.js)", () => {
  it("calculates standard Indian cumulative FD (₹1,00,000 @ 7.25% for 3 years, quarterly)", () => {
    const result = calculateSingleFD(makeEntry());

    const expectedMaturity = new Decimal(100000)
      .mul(new Decimal(1).plus(new Decimal(0.0725).div(4)).pow(12))
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      .toNumber();
    const expectedInterest = new Decimal(expectedMaturity)
      .minus(100000)
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      .toNumber();

    expect(result.tenureYears).toBe(3);
    expect(result.principal).toBe(100000);
    expect(result.maturityAmount).toBe(expectedMaturity);
    expect(result.maturityAmount).toBe(124054.7);
    expect(result.totalInterest).toBe(expectedInterest);
    expect(result.totalInterest).toBe(24054.7);
    expect(result.totalValueReceived).toBe(124054.7);
    expect(result.effectiveAnnualYield).toBe(7.45);
    expect(result.periodicPayout).toBeNull();
    expect(result.payoutCount).toBeNull();

    expect(result.schedule).toHaveLength(3);
    expect(result.schedule.map((s) => s.periodLabel)).toEqual([
      "Year 1",
      "Year 2",
      "Year 3",
    ]);
    expect(result.schedule[0].openingBalance).toBe(100000);
    expect(result.schedule[2].closingBalance).toBe(result.maturityAmount);
    expect(result.schedule[2].cumulativeInterest).toBe(result.totalInterest);
  });

  it("orders compounding yields strictly as Monthly > Quarterly > Half-yearly > Annually", () => {
    const monthly = calculateSingleFD(
      makeEntry({ compoundingFrequency: "monthly" })
    );
    const quarterly = calculateSingleFD(
      makeEntry({ compoundingFrequency: "quarterly" })
    );
    const halfYearly = calculateSingleFD(
      makeEntry({ compoundingFrequency: "half-yearly" })
    );
    const annually = calculateSingleFD(
      makeEntry({ compoundingFrequency: "annually" })
    );

    expect(monthly.maturityAmount).toBeGreaterThan(quarterly.maturityAmount);
    expect(quarterly.maturityAmount).toBeGreaterThan(halfYearly.maturityAmount);
    expect(halfYearly.maturityAmount).toBeGreaterThan(annually.maturityAmount);

    expect(monthly.effectiveAnnualYield).toBeGreaterThan(
      quarterly.effectiveAnnualYield
    );
    expect(quarterly.effectiveAnnualYield).toBeGreaterThan(
      halfYearly.effectiveAnnualYield
    );
    expect(halfYearly.effectiveAnnualYield).toBeGreaterThan(
      annually.effectiveAnnualYield
    );
  });

  it("treats duration in months (18 months) identically to fractional years (1.5 years)", () => {
    const inMonths = calculateSingleFD(
      makeEntry({ duration: 18, durationUnit: "months" })
    );
    const inYears = calculateSingleFD(
      makeEntry({ duration: 1.5, durationUnit: "years" })
    );

    expect(inMonths.tenureYears).toBe(1.5);
    expect(inMonths.maturityAmount).toBe(inYears.maturityAmount);
    expect(inMonths.totalInterest).toBe(inYears.totalInterest);
    expect(inMonths.effectiveAnnualYield).toBe(inYears.effectiveAnnualYield);

    expect(inMonths.schedule).toHaveLength(2);
    expect(inMonths.schedule.map((s) => s.periodLabel)).toEqual([
      "Year 1",
      "18 Mos",
    ]);
    expect(inYears.schedule.map((s) => s.periodLabel)).toEqual([
      "Year 1",
      "1.5 Yrs",
    ]);
    expect(inMonths.schedule[1].closingBalance).toBe(
      inYears.schedule[1].closingBalance
    );
  });

  it("calculates non-cumulative simple interest, periodic payouts, and short-tenure cap", () => {
    const quarterlyPayout = calculateSingleFD(
      makeEntry({
        principal: 200000,
        annualRate: 7.5,
        duration: 2,
        durationUnit: "years",
        interestType: "non-cumulative",
        payoutFrequency: "quarterly",
      })
    );

    expect(quarterlyPayout.maturityAmount).toBe(200000);
    expect(quarterlyPayout.totalInterest).toBe(30000);
    expect(quarterlyPayout.totalValueReceived).toBe(230000);
    expect(quarterlyPayout.periodicPayout).toBe(3750);
    expect(quarterlyPayout.payoutCount).toBe(8);
    expect(quarterlyPayout.effectiveAnnualYield).toBe(7.5);
    expect(quarterlyPayout.schedule).toHaveLength(2);
    expect(quarterlyPayout.schedule[0].interestEarned).toBe(15000);
    expect(quarterlyPayout.schedule[1].cumulativeInterest).toBe(30000);

    // When tenure (6 months) is shorter than one annual payout period, cap periodicPayout at totalInterest
    const shortAnnualPayout = calculateSingleFD(
      makeEntry({
        principal: 100000,
        annualRate: 8,
        duration: 6,
        durationUnit: "months",
        interestType: "non-cumulative",
        payoutFrequency: "annually",
      })
    );

    expect(shortAnnualPayout.totalInterest).toBe(4000);
    expect(shortAnnualPayout.periodicPayout).toBe(4000);
    expect(shortAnnualPayout.payoutCount).toBe(0.5);
    expect(shortAnnualPayout.schedule).toHaveLength(1);
    expect(shortAnnualPayout.schedule[0].periodLabel).toBe("6 Mos");
  });

  it("maintains rounding stability for large principals (₹10 Cr) and decimal rates (7.35%)", () => {
    const largeFd = calculateSingleFD(
      makeEntry({
        principal: 100_000_000,
        annualRate: 7.35,
        duration: 5,
        durationUnit: "years",
        compoundingFrequency: "quarterly",
      })
    );

    const exactMaturity = new Decimal("100000000")
      .mul(new Decimal(1).plus(new Decimal("0.0735").div(4)).pow(20))
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      .toNumber();

    expect(largeFd.maturityAmount).toBe(exactMaturity);
    expect(largeFd.totalInterest).toBe(
      new Decimal(exactMaturity).minus("100000000").toNumber()
    );
    expect(Number.isFinite(largeFd.maturityAmount)).toBe(true);
  });

  it("aggregates multi-FD portfolio totals and computes weighted average rate", () => {
    const fd1 = makeEntry({
      id: "fd-1",
      name: "SBI Core",
      principal: 100000,
      annualRate: 7.0,
      duration: 2,
      interestType: "cumulative",
      compoundingFrequency: "quarterly",
    });
    const fd2 = makeEntry({
      id: "fd-2",
      name: "HDFC Income",
      principal: 300000,
      annualRate: 8.0,
      duration: 2,
      interestType: "non-cumulative",
      payoutFrequency: "monthly",
    });

    const portfolio = calculateIndependentPortfolio([fd1, fd2]);

    expect(portfolio.results).toHaveLength(2);
    expect(portfolio.summary.fdCount).toBe(2);
    expect(portfolio.summary.totalPrincipal).toBe(400000);
    // Weighted avg = (100000*7 + 300000*8) / 400000 = 7.75%
    expect(portfolio.summary.weightedAverageRate).toBe(7.75);

    const expectedTotalInterest = new Decimal(portfolio.results[0].totalInterest)
      .plus(portfolio.results[1].totalInterest)
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      .toNumber();
    const expectedTotalMaturity = new Decimal(400000)
      .plus(expectedTotalInterest)
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      .toNumber();

    expect(portfolio.summary.totalInterest).toBe(expectedTotalInterest);
    expect(portfolio.summary.totalMaturityValue).toBe(expectedTotalMaturity);
    expect(portfolio.summary.overallReturnPercent).toBe(
      new Decimal(expectedTotalInterest)
        .div(400000)
        .mul(100)
        .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
        .toNumber()
    );
  });
});
