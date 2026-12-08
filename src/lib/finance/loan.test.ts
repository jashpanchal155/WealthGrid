import { describe, expect, it } from "vitest";
import {
  calculateCombinedLoans,
  calculateLoanItem,
  computeStandardEmi,
  getDynamicEmiBounds,
  solveTenureFromEmi,
  type LoanItem,
} from "@/lib/finance/loan";

describe("Loan & EMI Amortization Engine", () => {
  const fixedRefDate = new Date(2026, 11, 1); // Dec 2026

  it("Scenario 1 (driver: 'tenure'): ₹1,00,00,000 @ 2% for 10 yrs computes exact EMI, interest, and 0 balance", () => {
    const result = calculateLoanItem(
      {
        id: "loan-1",
        name: "Home Loan",
        driver: "tenure",
        loanAmount: 10_000_000,
        interestRate: 2,
        tenureYears: 10,
        monthlyEmiBudget: 92_013,
        prepaymentEnabled: false,
        annualPrepayment: 0,
      },
      0,
      fixedRefDate
    );

    expect(result.isInfiniteTrap).toBe(false);
    expect(result.monthlyEmi).toBe(92013);
    expect(result.totalMonths).toBe(120);
    expect(result.tenureLabel).toBe("10 Yrs");
    expect(result.payoffDateLabel).toBe("Dec 2036");
    expect(result.totalInterest).toBe(1041614);
    expect(result.totalPayable).toBe(11041614);
    expect(result.yearlySchedule).toHaveLength(10);
    expect(result.yearlySchedule[9]?.endingBalance).toBe(0);
  });

  it("Scenario 2 (driver: 'emi'): ₹1,00,00,000 @ 2% with ₹50,000/mo settles in 244 months (20 Yrs 4 Mos)", () => {
    const result = calculateLoanItem(
      {
        id: "loan-2",
        name: "Budgeted Loan",
        driver: "emi",
        loanAmount: 10_000_000,
        interestRate: 2,
        tenureYears: 20.33,
        monthlyEmiBudget: 50_000,
        prepaymentEnabled: false,
        annualPrepayment: 0,
      },
      0,
      fixedRefDate
    );

    expect(result.isInfiniteTrap).toBe(false);
    expect(result.totalMonths).toBe(244);
    expect(result.tenureLabel).toBe("20 Yrs 4 Mos");
    expect(result.yearlySchedule).toHaveLength(21);
    const finalYear = result.yearlySchedule[20];
    expect(finalYear?.endingBalance).toBe(0);
    // Final year has 4 months where month 244 is a partial closing EMI (< 4 * ₹50,000)
    expect(finalYear?.totalPaid).toBeLessThan(200_000);
  });

  it("Infinite Loan Safeguard: flags EMI <= monthly interest floor without looping or NaN", () => {
    const result = calculateLoanItem({
      id: "loan-trap",
      name: "Trap Loan",
      driver: "emi",
      loanAmount: 10_000_000,
      interestRate: 8.5,
      tenureYears: 20,
      monthlyEmiBudget: 50_000,
      prepaymentEnabled: false,
      annualPrepayment: 0,
    });

    expect(result.isInfiniteTrap).toBe(true);
    expect(result.monthlyInterestFloor).toBe(70834);
    expect(result.minRequiredEmi).toBeGreaterThanOrEqual(70900);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayable).toBe(0);
    expect(result.yearlySchedule).toEqual([]);
  });

  it("Two-way sync (tenure -> emi -> tenure) and getDynamicEmiBounds stay accurate", () => {
    const principal = 5_000_000;
    const rate = 8.5;
    const initialTenure = 15;

    const exactEmi = computeStandardEmi(principal, rate, initialTenure);
    expect(Math.round(exactEmi)).toBe(49237);

    // Solving tenure from the computed EMI round-trips back to 15 years (180 months)
    const solved = solveTenureFromEmi(principal, rate, exactEmi);
    expect(solved.isInfiniteTrap).toBe(false);
    expect(solved.totalMonths).toBe(180);
    expect(solved.tenureYears).toBe(15);

    // Sub-1-year high-EMI budget resolves cleanly in months (e.g., 11 months)
    const emi11Mos = computeStandardEmi(1_000_000, 9.2, 11 / 12);
    const solvedShort = solveTenureFromEmi(1_000_000, 9.2, emi11Mos);
    expect(solvedShort.totalMonths).toBe(11);
    expect(solvedShort.tenureYears).toBe(0.92);

    // Dynamic bounds span 30-year EMI to 1-year EMI
    const bounds = getDynamicEmiBounds(principal, rate);
    expect(bounds.minEmi).toBe(Math.ceil(computeStandardEmi(principal, rate, 30)));
    expect(bounds.maxEmi).toBe(Math.ceil(computeStandardEmi(principal, rate, 1)));
    expect(bounds.maxEmi).toBeGreaterThan(bounds.minEmi);
    expect(Math.round(exactEmi)).toBeGreaterThan(bounds.minEmi);
    expect(Math.round(exactEmi)).toBeLessThan(bounds.maxEmi);
  });

  it("Annual prepayment reduces payoff duration without overwriting base tenureYears", () => {
    const baseLoan: LoanItem = {
      id: "loan-prepay",
      name: "Home Loan",
      driver: "tenure",
      loanAmount: 5_000_000,
      interestRate: 8.5,
      tenureYears: 20,
      monthlyEmiBudget: 43_391,
      prepaymentEnabled: false,
      annualPrepayment: 50_000,
    };

    const withoutPrepay = calculateLoanItem(baseLoan, 0, fixedRefDate);
    const withPrepay = calculateLoanItem(
      { ...baseLoan, prepaymentEnabled: true },
      0,
      fixedRefDate
    );

    expect(withPrepay.baseTotalMonths).toBe(240);
    expect(withPrepay.tenureYears).toBe(20);
    expect(withPrepay.interestSaved).toBeGreaterThan(0);
    expect(withPrepay.monthsSaved).toBeGreaterThan(0);
    expect(withPrepay.totalMonths).toBeLessThan(withoutPrepay.totalMonths);
    expect(withPrepay.totalInterest).toBe(
      withoutPrepay.totalInterest - withPrepay.interestSaved
    );
    expect(withPrepay.totalMonths).toBe(
      withoutPrepay.totalMonths - withPrepay.monthsSaved
    );
    expect(withoutPrepay.yearlySchedule).toHaveLength(20);
    expect(withPrepay.yearlySchedule.length).toBeLessThan(
      withoutPrepay.yearlySchedule.length
    );
    expect(
      withPrepay.yearlySchedule[withPrepay.yearlySchedule.length - 1]
        ?.endingBalance
    ).toBe(0);
    expect(withoutPrepay.yearlySchedule[19]?.endingBalance).toBe(0);
  });

  it("Handles < 12 months short-tenure partial closing EMI cleanly", () => {
    const shortLoan = calculateLoanItem(
      {
        id: "loan-short",
        name: "Short Loan",
        driver: "emi",
        loanAmount: 100_000,
        interestRate: 4,
        tenureYears: 0.92,
        monthlyEmiBudget: 10_000,
        prepaymentEnabled: false,
        annualPrepayment: 0,
      },
      0,
      fixedRefDate
    );

    expect(shortLoan.isInfiniteTrap).toBe(false);
    expect(shortLoan.totalMonths).toBe(11);
    expect(shortLoan.tenureLabel).toBe("11 Mos");
    expect(shortLoan.yearlySchedule).toHaveLength(1);
    expect(shortLoan.yearlySchedule[0]?.endingBalance).toBe(0);
    expect(shortLoan.yearlySchedule[0]?.totalPaid).toBeLessThan(110_000);
  });

  it("Excludes infinite-trap loans cleanly inside calculateCombinedLoans", () => {
    const validCarLoan: LoanItem = {
      id: "loan-valid",
      name: "Car Loan",
      driver: "tenure",
      loanAmount: 1_000_000,
      interestRate: 9.2,
      tenureYears: 5,
      monthlyEmiBudget: 20_856,
      prepaymentEnabled: false,
      annualPrepayment: 0,
    };

    const trapHomeLoan: LoanItem = {
      id: "loan-trap-multi",
      name: "Under-EMI Home Loan",
      driver: "emi",
      loanAmount: 10_000_000,
      interestRate: 8.5,
      tenureYears: 20,
      monthlyEmiBudget: 50_000,
      prepaymentEnabled: false,
      annualPrepayment: 0,
    };

    const combined = calculateCombinedLoans(
      [validCarLoan, trapHomeLoan],
      fixedRefDate
    );

    expect(combined.hasInfiniteTrap).toBe(true);
    expect(combined.validItemsCount).toBe(1);
    expect(combined.totalLoanAmount).toBe(1_000_000);
    expect(combined.combinedMonthlyEmi).toBe(combined.items[0]?.monthlyEmi);
    expect(combined.yearlySchedule).toHaveLength(5);
  });

  it("Handles 0% interest rate and multi-loan mismatched-tenure aggregation cleanly", () => {
    const zeroRateLoan: LoanItem = {
      id: "loan-zero",
      name: "Zero Interest Loan",
      driver: "tenure",
      loanAmount: 120_000,
      interestRate: 0,
      tenureYears: 2,
      monthlyEmiBudget: 5_000,
      prepaymentEnabled: false,
      annualPrepayment: 0,
    };

    const shortCarLoan: LoanItem = {
      id: "loan-car",
      name: "Car Loan",
      driver: "tenure",
      loanAmount: 1_000_000,
      interestRate: 9.2,
      tenureYears: 5,
      monthlyEmiBudget: 20_856,
      prepaymentEnabled: false,
      annualPrepayment: 0,
    };

    const combined = calculateCombinedLoans(
      [zeroRateLoan, shortCarLoan],
      fixedRefDate
    );

    expect(combined.items[0]?.monthlyEmi).toBe(5000);
    expect(combined.items[0]?.totalInterest).toBe(0);
    expect(combined.items[0]?.totalPayable).toBe(120000);

    expect(combined.maxMonths).toBe(60);
    expect(combined.yearlySchedule).toHaveLength(5);
    expect(combined.totalLoanAmount).toBe(1_120_000);
    expect(combined.combinedMonthlyEmi).toBe(
      (combined.items[0]?.monthlyEmi ?? 0) + (combined.items[1]?.monthlyEmi ?? 0)
    );
    expect(combined.yearlySchedule[2]?.endingBalance).toBe(
      combined.items[1]?.yearlySchedule[2]?.endingBalance
    );
    expect(combined.yearlySchedule[4]?.endingBalance).toBe(0);
  });

  it("Test 5: ₹50,00,000 @ 8.5% for 20 Yrs with ₹1,00,000/yr prepayment saves substantial interest & years while baseline spans full 20 Yrs", () => {
    const baseline = calculateLoanItem(
      {
        id: "loan-t5-base",
        name: "Home Loan",
        driver: "tenure",
        loanAmount: 5_000_000,
        interestRate: 8.5,
        tenureYears: 20,
        monthlyEmiBudget: 43_391,
        prepaymentEnabled: false,
        annualPrepayment: 100_000,
      },
      0,
      fixedRefDate
    );

    const prepaid = calculateLoanItem(
      {
        id: "loan-t5-prepay",
        name: "Home Loan",
        driver: "tenure",
        loanAmount: 5_000_000,
        interestRate: 8.5,
        tenureYears: 20,
        monthlyEmiBudget: 43_391,
        prepaymentEnabled: true,
        annualPrepayment: 100_000,
      },
      0,
      fixedRefDate
    );

    expect(baseline.yearlySchedule).toHaveLength(20);
    expect(baseline.yearlySchedule[19]?.endingBalance).toBe(0);

    expect(prepaid.interestSaved).toBeGreaterThan(0);
    expect(prepaid.monthsSaved).toBeGreaterThan(0);
    expect(prepaid.totalMonths).toBeLessThan(240);
    expect(prepaid.yearlySchedule.length).toBeLessThan(20);
    expect(
      prepaid.yearlySchedule[prepaid.yearlySchedule.length - 1]?.endingBalance
    ).toBe(0);
    expect(
      Math.abs(
        prepaid.interestSaved - (baseline.totalInterest - prepaid.totalInterest)
      )
    ).toBeLessThanOrEqual(1);
    expect(prepaid.monthsSaved).toBe(240 - prepaid.totalMonths);
  });

  it("Test 7 & 8: Worst-case crore loan (₹5Cr @ 24% · 30 Yrs) & Home + Car combined overview produce valid finite results", () => {
    const maxCrore = calculateLoanItem(
      {
        id: "loan-crore",
        name: "Commercial Loan",
        driver: "tenure",
        loanAmount: 50_000_000,
        interestRate: 24,
        tenureYears: 30,
        monthlyEmiBudget: 1_000_837,
        prepaymentEnabled: true,
        annualPrepayment: 500_000,
      },
      0,
      fixedRefDate
    );

    expect(Number.isFinite(maxCrore.monthlyEmi)).toBe(true);
    expect(Number.isFinite(maxCrore.totalInterest)).toBe(true);
    expect(Number.isFinite(maxCrore.totalPayable)).toBe(true);
    expect(Number.isFinite(maxCrore.interestPercent)).toBe(true);
    expect(maxCrore.principalPercent + maxCrore.interestPercent).toBe(100);
    expect(
      maxCrore.yearlySchedule[maxCrore.yearlySchedule.length - 1]
        ?.endingBalance
    ).toBe(0);

    const homeLoan: LoanItem = {
      id: "home-preset",
      name: "Home Loan",
      driver: "tenure",
      loanAmount: 5_000_000,
      interestRate: 8.5,
      tenureYears: 20,
      monthlyEmiBudget: 43_391,
      prepaymentEnabled: false,
      annualPrepayment: 50_000,
    };

    const carLoan: LoanItem = {
      id: "car-preset",
      name: "Car Loan",
      driver: "tenure",
      loanAmount: 1_000_000,
      interestRate: 9.2,
      tenureYears: 5,
      monthlyEmiBudget: 20_856,
      prepaymentEnabled: false,
      annualPrepayment: 50_000,
    };

    const combined = calculateCombinedLoans([homeLoan, carLoan], fixedRefDate);
    expect(combined.validItemsCount).toBe(2);
    expect(combined.totalLoanAmount).toBe(6_000_000);
    expect(combined.combinedMonthlyEmi).toBe(
      (combined.items[0]?.monthlyEmi ?? 0) + (combined.items[1]?.monthlyEmi ?? 0)
    );
    expect(combined.totalInterest).toBe(
      (combined.items[0]?.totalInterest ?? 0) +
        (combined.items[1]?.totalInterest ?? 0)
    );
    expect(combined.yearlySchedule).toHaveLength(20);
    expect(combined.yearlySchedule[19]?.endingBalance).toBe(0);
  });
});
