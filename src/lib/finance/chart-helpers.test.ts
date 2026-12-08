import { describe, expect, it } from "vitest";
import {
  buildGrowthTimelineData,
  buildPrincipalVsInterestData,
} from "@/lib/finance/chart-helpers";
import { calculateIndependentPortfolio } from "@/lib/finance/fd-engine";
import type { FDEntryInput } from "@/lib/schemas/fd-schema";

const fd1: FDEntryInput = {
  id: "fd-1",
  name: "Short FD",
  principal: 100000,
  annualRate: 7,
  duration: 1,
  durationUnit: "years",
  interestType: "cumulative",
  compoundingFrequency: "quarterly",
  payoutFrequency: "quarterly",
};

const fd2: FDEntryInput = {
  id: "fd-2",
  name: "",
  principal: 200000,
  annualRate: 7.5,
  duration: 3,
  durationUnit: "years",
  interestType: "cumulative",
  compoundingFrequency: "quarterly",
  payoutFrequency: "quarterly",
};

describe("Chart Data Helpers", () => {
  it("shapes stacked bar chart data with fallback labels", () => {
    const portfolio = calculateIndependentPortfolio([fd1, fd2]);
    const barData = buildPrincipalVsInterestData(portfolio.results);

    expect(barData).toHaveLength(2);
    expect(barData[0]).toEqual({
      id: "fd-1",
      name: "Short FD",
      principal: 100000,
      interest: portfolio.results[0].totalInterest,
      totalValue: portfolio.results[0].totalValueReceived,
    });
    expect(barData[1].name).toBe("FD #2");
    expect(barData[1].principal).toBe(200000);
  });

  it("carries forward matured FD values across longer tenures without dropping totalPortfolio", () => {
    const portfolio = calculateIndependentPortfolio([fd1, fd2]);
    const { data, series } = buildGrowthTimelineData(portfolio.results);

    expect(series).toEqual([
      { key: "fd_0", id: "fd-1", name: "Short FD" },
      { key: "fd_1", id: "fd-2", name: "FD #2" },
    ]);

    expect(data.map((d) => d.label)).toEqual([
      "Start",
      "Year 1",
      "Year 2",
      "Year 3",
    ]);

    const fd1Maturity = portfolio.results[0].maturityAmount;
    // FD #1 matured at Year 1; Years 2 and 3 must carry forward its final balance.
    expect(data[1].fd_0).toBe(fd1Maturity);
    expect(data[2].fd_0).toBe(fd1Maturity);
    expect(data[3].fd_0).toBe(fd1Maturity);

    // Total portfolio stays monotonically non-decreasing.
    expect(data[1].totalPortfolio).toBeGreaterThan(data[0].totalPortfolio);
    expect(data[2].totalPortfolio).toBeGreaterThan(data[1].totalPortfolio);
    expect(data[3].totalPortfolio).toBeGreaterThan(data[2].totalPortfolio);
  });

  it("reconciles final totalPortfolio with summary.totalMaturityValue for mixed cumulative & non-cumulative FDs", () => {
    const nonCumFd: FDEntryInput = {
      id: "fd-noncum",
      name: "Monthly Payout",
      principal: 150000,
      annualRate: 8,
      duration: 2,
      durationUnit: "years",
      interestType: "non-cumulative",
      compoundingFrequency: "quarterly",
      payoutFrequency: "monthly",
    };

    const portfolio = calculateIndependentPortfolio([fd1, nonCumFd]);
    const { data } = buildGrowthTimelineData(portfolio.results);
    const finalPoint = data[data.length - 1];

    expect(finalPoint.fd_1).toBe(portfolio.results[1].totalValueReceived);
    expect(finalPoint.totalPortfolio).toBe(portfolio.summary.totalMaturityValue);
  });
});
