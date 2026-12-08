import { describe, expect, it } from "vitest";
import {
  calculateCombinedFDs,
  calculateFD,
  type FDItem,
} from "@/lib/finance/fd";
import {
  createDefaultFdItem,
  fdPortfolioSchema,
  saveFdPlanSchema,
} from "@/lib/schemas/fd-plan-schema";

describe("Indian FD Compounding Engine", () => {
  const fixedRefDate = new Date(2026, 11, 1); // Dec 2026

  it("Standard Quarterly Compounding: ₹1,00,000 @ 7% for 5 Yrs -> ₹1,41,478 maturity & ₹41,478 interest", () => {
    const result = calculateFD(
      {
        id: "fd-1",
        name: "Fixed Deposit 1",
        principal: 100_000,
        interestRate: 7,
        tenureYears: 5,
        compounding: "quarterly",
        isSeniorCitizen: false,
      },
      0,
      fixedRefDate
    );

    expect(result.maturityValue).toBe(141478);
    expect(result.totalInterest).toBe(41478);
    expect(result.yearlySchedule).toHaveLength(5);
    expect(result.yearlySchedule[4]?.totalValue).toBe(141478);
    expect(result.maturityDateLabel).toBe("Dec 2031");
  });

  it("Default Preset Check: ₹5,00,000 @ 7.5% for 5 Yrs (quarterly) -> ₹7,24,974 maturity, ₹2,24,974 interest, 7.71% APY", () => {
    const result = calculateFD(
      {
        id: "fd-default",
        name: "Fixed Deposit 1",
        principal: 500_000,
        interestRate: 7.5,
        tenureYears: 5,
        compounding: "quarterly",
        isSeniorCitizen: false,
      },
      0,
      fixedRefDate
    );

    expect(result.maturityValue).toBe(724974);
    expect(result.totalInterest).toBe(224974);
    expect(result.apyPercent).toBe(7.71);
    expect(result.maturityDateLabel).toBe("Dec 2031");
  });

  it("Respects compounding frequency order: monthly > quarterly > half-yearly > yearly", () => {
    const base: Omit<FDItem, "compounding"> = {
      id: "fd-freq",
      name: "Frequency Test",
      principal: 500_000,
      interestRate: 8,
      tenureYears: 5,
      isSeniorCitizen: false,
    };

    const monthly = calculateFD({ ...base, compounding: "monthly" });
    const quarterly = calculateFD({ ...base, compounding: "quarterly" });
    const halfYearly = calculateFD({ ...base, compounding: "half-yearly" });
    const yearly = calculateFD({ ...base, compounding: "yearly" });

    expect(monthly.maturityValue).toBeGreaterThan(quarterly.maturityValue);
    expect(quarterly.maturityValue).toBeGreaterThan(halfYearly.maturityValue);
    expect(halfYearly.maturityValue).toBeGreaterThan(yearly.maturityValue);
  });

  it("Senior Citizen toggle adds +0.50% rate, computes exact seniorBonusInterest & baselineYearlyValues", () => {
    const regular = calculateFD(
      {
        id: "fd-reg",
        name: "Regular FD",
        principal: 500_000,
        interestRate: 7.5,
        tenureYears: 5,
        compounding: "quarterly",
        isSeniorCitizen: false,
      },
      0,
      fixedRefDate
    );

    const senior = calculateFD(
      {
        id: "fd-sr",
        name: "Senior FD",
        principal: 500_000,
        interestRate: 7.5,
        tenureYears: 5,
        compounding: "quarterly",
        isSeniorCitizen: true,
      },
      0,
      fixedRefDate
    );

    expect(senior.effectiveRatePercent).toBe(8.0);
    expect(senior.maturityValue).toBe(742974);
    expect(senior.seniorBonusInterest).toBe(18000);
    expect(senior.seniorBonusInterest).toBe(
      senior.maturityValue - regular.maturityValue
    );
    expect(senior.baselineYearlyValues).toEqual(
      regular.yearlySchedule.map((row) => row.totalValue)
    );
  });

  it("Handles 0% interest, NaN/cleared inputs & fractional tenures (1.5 & 2.5 Yrs) cleanly", () => {
    const zeroRate = calculateFD({
      id: "fd-zero",
      name: "Zero FD",
      principal: 100_000,
      interestRate: 0,
      tenureYears: 3,
      compounding: "quarterly",
      isSeniorCitizen: false,
    });

    expect(zeroRate.maturityValue).toBe(100_000);
    expect(zeroRate.totalInterest).toBe(0);
    expect(zeroRate.apyPercent).toBe(0);
    expect(Number.isNaN(zeroRate.interestPercent)).toBe(false);

    const clearedInput = calculateFD({
      id: "fd-cleared",
      name: " ",
      principal: Number.NaN,
      interestRate: Number.NaN,
      tenureYears: Number.NaN,
      compounding: "quarterly",
      isSeniorCitizen: false,
    });

    expect(Number.isFinite(clearedInput.maturityValue)).toBe(true);
    expect(Number.isFinite(clearedInput.totalInterest)).toBe(true);
    expect(clearedInput.maturityValue).toBe(0);
    expect(clearedInput.name).toBe("Fixed Deposit 1");

    const fractional15 = calculateFD(
      {
        id: "fd-frac-15",
        name: "1.5 Yr FD",
        principal: 200_000,
        interestRate: 7.25,
        tenureYears: 1.5,
        compounding: "quarterly",
        isSeniorCitizen: false,
      },
      0,
      fixedRefDate
    );

    expect(fractional15.yearlySchedule).toHaveLength(2);
    expect(fractional15.yearlySchedule[1]?.year).toBe(1.5);
    expect(fractional15.maturityDateLabel).toBe("Jun 2028");
    const expectedExact15 = Math.round(200_000 * Math.pow(1 + 0.0725 / 4, 6));
    expect(fractional15.maturityValue).toBe(expectedExact15);
    expect(fractional15.yearlySchedule[1]?.totalValue).toBe(expectedExact15);

    const fractional25 = calculateFD(
      {
        id: "fd-frac-25",
        name: "2.5 Yr FD",
        principal: 200_000,
        interestRate: 7.25,
        tenureYears: 2.5,
        compounding: "quarterly",
        isSeniorCitizen: false,
      },
      0,
      fixedRefDate
    );
    expect(fractional25.yearlySchedule).toHaveLength(3);
    expect(fractional25.yearlySchedule[2]?.year).toBe(2.5);
    expect(fractional25.maturityDateLabel).toBe("Jun 2029");
  });

  it("Worst-case Crore boundary (₹5 Cr @ 15% for 20 Yrs, Senior Citizen ON) computes finite exact totals", () => {
    const maxFd = calculateFD({
      id: "fd-max",
      name: "Max Crore FD",
      principal: 50_000_000,
      interestRate: 15,
      tenureYears: 20,
      compounding: "quarterly",
      isSeniorCitizen: true,
    });

    const expectedMaturity = Math.round(
      50_000_000 * Math.pow(1 + 0.155 / 4, 80)
    );
    expect(Number.isFinite(maxFd.maturityValue)).toBe(true);
    expect(maxFd.maturityValue).toBe(expectedMaturity);
    expect(maxFd.totalInterest).toBe(expectedMaturity - 50_000_000);
    expect(maxFd.yearlySchedule).toHaveLength(20);
    expect(maxFd.seniorBonusInterest).toBeGreaterThan(0);
  });

  it("Schema validation preserves all FD fields for Supabase save/load roundtrip", () => {
    const sample: FDItem[] = [
      {
        ...createDefaultFdItem(0, "fd-uuid-1"),
        name: "Senior Ladder Tranche",
        principal: 750_000,
        interestRate: 7.85,
        tenureYears: 2.5,
        compounding: "monthly",
        isSeniorCitizen: true,
      },
    ];

    const parsedSave = saveFdPlanSchema.safeParse({
      planName: "Retirement Ladder",
      items: sample,
    });
    expect(parsedSave.success).toBe(true);

    const parsedLoad = fdPortfolioSchema.safeParse({ items: sample });
    expect(parsedLoad.success).toBe(true);
    if (parsedLoad.success) {
      expect(parsedLoad.data.items[0]).toEqual(sample[0]);
    }
  });

  it("Multi-FD mismatched tenure aggregation carries forward matured FD1 value in years 4–5", () => {
    const fd1: FDItem = {
      id: "fd-3yr",
      name: "Short Ladder FD",
      principal: 300_000,
      interestRate: 7,
      tenureYears: 3,
      compounding: "quarterly",
      isSeniorCitizen: false,
    };

    const fd2: FDItem = {
      id: "fd-5yr",
      name: "Long Ladder FD",
      principal: 500_000,
      interestRate: 7.5,
      tenureYears: 5,
      compounding: "quarterly",
      isSeniorCitizen: true,
    };

    const combined = calculateCombinedFDs([fd1, fd2], fixedRefDate);

    expect(combined.items).toHaveLength(2);
    expect(combined.totalPrincipal).toBe(800_000);
    expect(combined.maxTenureYears).toBe(5);
    expect(combined.yearlySchedule).toHaveLength(5);
    expect(combined.hasSeniorCitizen).toBe(true);
    expect(combined.combinedBaselineValues).toHaveLength(5);

    const fd1Res = combined.items[0];
    const fd2Res = combined.items[1];
    expect(combined.totalInterest).toBe(
      (fd1Res?.totalInterest ?? 0) + (fd2Res?.totalInterest ?? 0)
    );
    expect(combined.totalMaturityValue).toBe(
      (fd1Res?.maturityValue ?? 0) + (fd2Res?.maturityValue ?? 0)
    );

    // Year 4 holds fd1's Year 3 matured totalValue + fd2's Year 4 totalValue
    const y4Expected =
      (fd1Res?.yearlySchedule[2]?.totalValue ?? 0) +
      (fd2Res?.yearlySchedule[3]?.totalValue ?? 0);
    expect(combined.yearlySchedule[3]?.totalValue).toBe(y4Expected);
    expect(combined.yearlySchedule[4]?.totalValue).toBe(
      combined.totalMaturityValue
    );
  });
});
