import Decimal from "decimal.js";
import { describe, expect, it } from "vitest";
import {
  calculateSingleSip,
  calculateSipPortfolio,
  type SipItemInput,
} from "@/lib/finance/sip";

describe("SIP Calculation Engine (Decimal.js)", () => {
  it("matches standard beginning-of-month SIP formula (₹1,000/mo @ 10% for 10 yrs = ₹2,06,552)", () => {
    const result = calculateSingleSip({
      id: "sip-1",
      name: "Nifty 50 Index",
      monthlyInvestment: 1000,
      expectedAnnualReturn: 10,
      tenureYears: 10,
      stepUpEnabled: false,
      stepUpAmount: 0,
    });

    const i = new Decimal(10).div(12).div(100);
    const n = 120;
    const closedFormMaturity = new Decimal(1000)
      .mul(
        new Decimal(1).plus(i).pow(n).minus(1).div(i)
      )
      .mul(new Decimal(1).plus(i))
      .toDecimalPlaces(0, Decimal.ROUND_HALF_UP)
      .toNumber();

    expect(result.totalInvested).toBe(120000);
    expect(result.estimatedReturns).toBe(86552);
    expect(result.maturityValue).toBe(206552);
    expect(result.maturityValue).toBe(closedFormMaturity);
    expect(result.yearlyBreakdown).toHaveLength(10);
    expect(result.yearlyBreakdown[9]).toEqual({
      year: 10,
      invested: 120000,
      returns: 86552,
      totalValue: 206552,
    });
  });

  it("handles 0% expected return cleanly without division-by-zero", () => {
    const result = calculateSingleSip({
      id: "sip-zero",
      name: "Cash Reserve",
      monthlyInvestment: 2500,
      expectedAnnualReturn: 0,
      tenureYears: 3,
    });

    expect(result.totalInvested).toBe(90000);
    expect(result.estimatedReturns).toBe(0);
    expect(result.maturityValue).toBe(90000);
  });

  it("computes fixed rupee annual step-up SIP accurately from Year 2 onward", () => {
    const flatSip = calculateSingleSip({
      id: "sip-flat",
      name: "Flat SIP",
      monthlyInvestment: 5000,
      expectedAnnualReturn: 12,
      tenureYears: 3,
      stepUpEnabled: false,
      stepUpAmount: 500,
    });

    const stepUpSip = calculateSingleSip({
      id: "sip-stepup",
      name: "Step-up SIP",
      monthlyInvestment: 5000,
      expectedAnnualReturn: 12,
      tenureYears: 3,
      stepUpEnabled: true,
      stepUpAmount: 500,
    });

    // When stepUpEnabled is false, stepUpAmount is ignored (₹5,000 * 36 = ₹1,80,000)
    expect(flatSip.totalInvested).toBe(180000);
    expect(flatSip.stepUpAmount).toBe(0);

    // Year 1: ₹5,000/mo (60,000)
    // Year 2: ₹5,500/mo (+66,000 -> 1,26,000)
    // Year 3: ₹6,000/mo (+72,000 -> 1,98,000)
    expect(stepUpSip.yearlyBreakdown[0]?.invested).toBe(60000);
    expect(stepUpSip.yearlyBreakdown[1]?.invested).toBe(126000);
    expect(stepUpSip.yearlyBreakdown[2]?.invested).toBe(198000);
    expect(stepUpSip.totalInvested).toBe(198000);
    expect(stepUpSip.maturityValue).toBeGreaterThan(flatSip.maturityValue);
    expect(stepUpSip.estimatedReturns).toBe(
      stepUpSip.maturityValue - stepUpSip.totalInvested
    );

    // Negative or NaN stepUpAmount is guarded cleanly as 0
    const guardedSip = calculateSingleSip({
      id: "sip-guarded",
      name: "Guarded SIP",
      monthlyInvestment: 5000,
      expectedAnnualReturn: 12,
      tenureYears: 3,
      stepUpEnabled: true,
      stepUpAmount: -500,
    });
    expect(guardedSip.totalInvested).toBe(180000);
    expect(guardedSip.stepUpAmount).toBe(0);
  });

  it("aggregates multi-fund mismatched-tenure portfolio and carries forward matured SIPs", () => {
    const inputs: SipItemInput[] = [
      {
        id: "sip-a",
        name: "Short Term Equity",
        monthlyInvestment: 1000,
        expectedAnnualReturn: 12,
        tenureYears: 5,
      },
      {
        id: "sip-b",
        name: "Core Flexi Cap",
        monthlyInvestment: 2000,
        expectedAnnualReturn: 10,
        tenureYears: 10,
      },
    ];

    const portfolio = calculateSipPortfolio(inputs);

    expect(portfolio.items).toHaveLength(2);
    expect(portfolio.maxTenureYears).toBe(10);
    expect(portfolio.combinedYearlyBreakdown).toHaveLength(10);

    const sip5Yr = portfolio.items[0];
    const sip10Yr = portfolio.items[1];

    expect(portfolio.totalInvested).toBe(
      sip5Yr.totalInvested + sip10Yr.totalInvested
    );
    expect(portfolio.estimatedReturns).toBe(
      sip5Yr.estimatedReturns + sip10Yr.estimatedReturns
    );
    expect(portfolio.totalMaturityValue).toBe(
      sip5Yr.maturityValue + sip10Yr.maturityValue
    );

    // Year 6 carries forward sip5Yr's Year 5 final balance (no artificial drop)
    const year5Combined = portfolio.combinedYearlyBreakdown[4];
    const year6Combined = portfolio.combinedYearlyBreakdown[5];
    expect(year6Combined.invested).toBeGreaterThan(year5Combined.invested);
    expect(year6Combined.totalValue).toBeGreaterThan(year5Combined.totalValue);

    // Final year reconciles 100% with portfolio summary
    const finalYear = portfolio.combinedYearlyBreakdown[9];
    expect(finalYear.invested).toBe(portfolio.totalInvested);
    expect(finalYear.returns).toBe(portfolio.estimatedReturns);
    expect(finalYear.totalValue).toBe(portfolio.totalMaturityValue);
  });
});
