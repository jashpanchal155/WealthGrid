import type { FDEntryInput } from "@/lib/schemas/fd-schema";

export interface GrowthSchedulePoint {
  periodLabel: string;
  elapsedYears: number;
  openingBalance: number;
  interestEarned: number;
  cumulativeInterest: number;
  closingBalance: number;
}

export interface FDCalculationResult {
  id: string;
  name: string;
  input: FDEntryInput;
  tenureYears: number;
  principal: number;
  totalInterest: number;
  maturityAmount: number;
  totalValueReceived: number;
  effectiveAnnualYield: number;
  periodicPayout: number | null;
  payoutCount: number | null;
  schedule: GrowthSchedulePoint[];
}

export interface PortfolioSummary {
  fdCount: number;
  totalPrincipal: number;
  totalInterest: number;
  totalMaturityValue: number;
  weightedAverageRate: number;
  overallReturnPercent: number;
}

export interface PortfolioCalculationResult {
  results: FDCalculationResult[];
  summary: PortfolioSummary;
}

export interface LadderRungResult {
  rungNumber: number;
  label: string;
  principal: number;
  tenureYears: number;
  annualRate: number;
  maturityYear: number;
  initialInterest: number;
  initialMaturityAmount: number;
  reinvestedYears: number;
  reinvestmentInterest: number;
  finalValue: number;
  effectiveAnnualYield: number;
}

export interface LadderSummary {
  totalPrincipal: number;
  totalInterest: number;
  totalFinalValue: number;
  weightedAverageRate: number;
  overallReturnPercent: number;
  horizonYears: number;
  liquidityEventsCount: number;
  averageLiquidityPerEvent: number;
}

export interface LumpSumComparison {
  lumpSumTenureYears: number;
  lumpSumRate: number;
  lumpSumMaturityValue: number;
  lumpSumInterest: number;
  interestDifference: number;
  differencePercent: number;
}

export interface LadderMaturityTimelinePoint {
  maturityYear: number;
  yearLabel: string;
  principalMaturing: number;
  interestMaturing: number;
  totalMaturing: number;
  rungLabels: string[];
}

export interface FDLadderResult {
  rungs: LadderRungResult[];
  summary: LadderSummary;
  lumpSumComparison: LumpSumComparison;
  maturityTimeline: LadderMaturityTimelinePoint[];
  reinvestOnMaturity: boolean;
}
