import Decimal from "decimal.js";
import type { FDCalculationResult } from "@/lib/finance/types";

export interface PrincipalVsInterestDatum {
  id: string;
  name: string;
  principal: number;
  interest: number;
  totalValue: number;
}

export interface GrowthTimelineSeries {
  key: string;
  id: string;
  name: string;
}

export interface GrowthTimelineDatum {
  elapsedYears: number;
  label: string;
  totalPortfolio: number;
  [fdKey: string]: number | string;
}

export interface GrowthTimelineResult {
  data: GrowthTimelineDatum[];
  series: GrowthTimelineSeries[];
}

export function getFDDisplayLabel(fd: FDCalculationResult, index: number): string {
  const customName = fd.input.name?.trim();
  return customName || `FD #${index + 1}`;
}

/**
 * Shapes calculated FD results into stacked bar chart data (Principal vs. Interest).
 */
export function buildPrincipalVsInterestData(
  results: FDCalculationResult[]
): PrincipalVsInterestDatum[] {
  return results.map((fd, index) => ({
    id: fd.id,
    name: getFDDisplayLabel(fd, index),
    principal: fd.principal,
    interest: fd.totalInterest,
    totalValue: fd.totalValueReceived,
  }));
}

function getSchedulePointTotalValue(
  fd: FDCalculationResult,
  point: FDCalculationResult["schedule"][number]
): number {
  if (fd.input.interestType === "non-cumulative") {
    return new Decimal(point.closingBalance)
      .plus(point.cumulativeInterest)
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      .toNumber();
  }
  return point.closingBalance;
}

function getClosingBalanceAtElapsed(
  fd: FDCalculationResult,
  elapsedYears: number
): number {
  if (elapsedYears <= 0 || fd.schedule.length === 0) {
    return fd.principal;
  }

  const exactMatch = fd.schedule.find(
    (point) => point.elapsedYears === elapsedYears
  );
  if (exactMatch) {
    return getSchedulePointTotalValue(fd, exactMatch);
  }

  const lastPoint = fd.schedule[fd.schedule.length - 1];
  const lastValue = getSchedulePointTotalValue(fd, lastPoint);
  if (elapsedYears >= lastPoint.elapsedYears) {
    return lastValue;
  }

  // Interpolate between surrounding checkpoints when another FD has an intermediate tenure.
  let prevElapsed = 0;
  let prevBalance = fd.principal;

  for (const point of fd.schedule) {
    const pointValue = getSchedulePointTotalValue(fd, point);
    if (point.elapsedYears > elapsedYears) {
      const span = point.elapsedYears - prevElapsed;
      if (span <= 0) return pointValue;
      const ratio = new Decimal(elapsedYears - prevElapsed).div(span);
      return new Decimal(prevBalance)
        .plus(new Decimal(pointValue - prevBalance).mul(ratio))
        .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
        .toNumber();
    }
    prevElapsed = point.elapsedYears;
    prevBalance = pointValue;
  }

  return lastValue;
}

function formatElapsedLabel(
  elapsedYears: number,
  results: FDCalculationResult[]
): string {
  if (elapsedYears === 0) return "Start";

  for (const fd of results) {
    const match = fd.schedule.find((p) => p.elapsedYears === elapsedYears);
    if (match) return match.periodLabel;
  }

  return Number.isInteger(elapsedYears)
    ? `Year ${elapsedYears}`
    : `${elapsedYears} Yrs`;
}

/**
 * Merges growth schedules across all FDs into a unified time-series dataset.
 * Carries forward final values for FDs that mature earlier so the portfolio curve never drops.
 */
export function buildGrowthTimelineData(
  results: FDCalculationResult[]
): GrowthTimelineResult {
  if (results.length === 0) {
    return { data: [], series: [] };
  }

  const series: GrowthTimelineSeries[] = results.map((fd, index) => ({
    key: `fd_${index}`,
    id: fd.id,
    name: getFDDisplayLabel(fd, index),
  }));

  const elapsedSet = new Set<number>([0]);
  for (const fd of results) {
    for (const point of fd.schedule) {
      elapsedSet.add(point.elapsedYears);
    }
  }

  const sortedElapsed = Array.from(elapsedSet).sort((a, b) => a - b);

  const data: GrowthTimelineDatum[] = sortedElapsed.map((elapsedYears) => {
    let totalDecimal = new Decimal(0);
    const entry: GrowthTimelineDatum = {
      elapsedYears,
      label: formatElapsedLabel(elapsedYears, results),
      totalPortfolio: 0,
    };

    results.forEach((fd, index) => {
      const value = getClosingBalanceAtElapsed(fd, elapsedYears);
      entry[`fd_${index}`] = value;
      totalDecimal = totalDecimal.plus(value);
    });

    entry.totalPortfolio = totalDecimal
      .toDecimalPlaces(2, Decimal.ROUND_HALF_UP)
      .toNumber();

    return entry;
  });

  return { data, series };
}
