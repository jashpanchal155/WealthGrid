"use client";

import {
  ArrowRight,
  Banknote,
  CalendarRange,
  Info,
  Landmark,
  Layers,
  Scale,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SavePlanDialog } from "@/components/plans/save-plan-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type {
  FDLadderResult,
  LadderMaturityTimelinePoint,
} from "@/lib/finance/types";
import { formatCompactINR, formatINR, formatPercent } from "@/lib/format";
import type { FDLadderInput } from "@/lib/schemas/laddering-schema";
import type { SavedPlanRecord } from "@/lib/schemas/saved-plan-schema";

interface LadderingResultsProps {
  result: FDLadderResult;
  submittedPayload?: FDLadderInput | null;
  onPlanSaved?: (saved: SavedPlanRecord) => void;
}

interface TimelineTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<{
    payload?: LadderMaturityTimelinePoint;
  }>;
}

function formatTenureYears(years: number): string {
  if (years === 0.5) return "6 Months";
  if (years === 1) return "1 Year";
  if (Number.isInteger(years)) return `${years} Years`;
  return `${Number(years.toFixed(2))} Years`;
}

function formatHorizonShort(years: number): string {
  return Number.isInteger(years) ? `${years} yrs` : `${Number(years.toFixed(2))} yrs`;
}

function LadderTimelineTooltip({
  active,
  label,
  payload,
}: TimelineTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  return (
    <div className="min-w-56 rounded-lg border border-border bg-card p-3 text-xs shadow-md">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-semibold text-foreground">{label}</span>
        <span className="text-[11px] text-muted-foreground">
          {datum.rungLabels.join(", ")}
        </span>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-xs bg-[#1F3A5F]" />
            Principal Maturing
          </span>
          <span className="font-medium text-foreground tabular-nums">
            {formatINR(datum.principalMaturing, 2)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-xs bg-[#16A36A]" />
            Interest Maturing
          </span>
          <span className="font-medium text-accent-growth tabular-nums">
            +{formatINR(datum.interestMaturing, 2)}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-border pt-1.5">
          <span className="font-medium text-foreground">Total Unlocking</span>
          <span className="font-bold text-primary tabular-nums">
            {formatINR(datum.totalMaturing, 2)}
          </span>
        </div>
      </div>
    </div>
  );
}

export function LadderingResults({
  result,
  submittedPayload,
  onPlanSaved,
}: LadderingResultsProps) {
  const { summary, lumpSumComparison, maturityTimeline, rungs } = result;
  const isPositiveDiff = lumpSumComparison.interestDifference >= 0;
  const absInterestDiff = Math.abs(lumpSumComparison.interestDifference);
  const defaultSaveTitle = `${rungs.length}-Rung FD Ladder`;

  return (
    <section aria-label="Calculated FD Ladder Results" className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            FD Ladder Projection
          </h2>
          <p className="text-sm text-muted-foreground">
            {result.reinvestOnMaturity
              ? "Auto-Reinvest strategy maximizing compounding up to final maturity"
              : "Cash-Out strategy delivering staggered liquidity at each milestone"}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Badge
            variant="secondary"
            className="bg-accent-growth/10 text-accent-growth font-medium"
          >
            {result.reinvestOnMaturity ? "Auto-Reinvest" : "Cash-Out Liquidity"}
          </Badge>
          {submittedPayload ? (
            <SavePlanDialog
              planData={{
                mode: "laddering",
                payload: submittedPayload,
                summaryPrincipal: summary.totalPrincipal,
                summaryInterest: summary.totalInterest,
                summaryMaturity: summary.totalFinalValue,
                defaultTitle: defaultSaveTitle,
              }}
              onSaved={onPlanSaved}
            />
          ) : null}
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border border-border bg-card shadow-xs ring-0">
          <CardContent className="space-y-2 pt-5 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Total Corpus Invested</span>
              <Landmark className="size-4 text-primary/70" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatINR(summary.totalPrincipal, 2)}
            </p>
            <p className="text-xs text-muted-foreground">
              Split across {rungs.length} ladder rungs
            </p>
          </CardContent>
        </Card>

        <Card className="border border-accent-growth/30 bg-card shadow-xs ring-0">
          <CardContent className="space-y-2 pt-5 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Total Ladder Interest</span>
              <TrendingUp className="size-4 text-accent-growth" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-accent-growth tabular-nums">
              {formatINR(summary.totalInterest, 2)}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              Weighted avg. rate: {formatPercent(summary.weightedAverageRate)}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-primary/30 bg-card shadow-xs ring-0">
          <CardContent className="space-y-2 pt-5 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Total Final Value</span>
              <Banknote className="size-4 text-primary" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-primary tabular-nums">
              {formatINR(summary.totalFinalValue, 2)}
            </p>
            <p className="text-xs font-medium text-accent-growth tabular-nums">
              Overall return: +{formatPercent(summary.overallReturnPercent)}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card shadow-xs ring-0">
          <CardContent className="space-y-2 pt-5 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Liquidity Cadence</span>
              <CalendarRange className="size-4 text-primary/70" />
            </div>
            <p className="text-xl font-bold tracking-tight text-foreground tabular-nums">
              {summary.liquidityEventsCount}{" "}
              {summary.liquidityEventsCount === 1 ? "maturity" : "maturities"}{" "}
              over {formatHorizonShort(summary.horizonYears)}
            </p>
            <p className="text-xs text-muted-foreground tabular-nums">
              Avg. {formatINR(summary.averageLiquidityPerEvent, 2)} per event
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Maturity & Liquidity Timeline Chart + Lump-Sum Comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="min-w-0 border border-border bg-card shadow-xs ring-0 lg:col-span-7">
          <CardHeader className="border-b border-border/70 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Layers className="size-4" />
              </span>
              <div>
                <CardTitle className="text-base font-semibold text-foreground">
                  Maturity &amp; Liquidity Timeline
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground">
                  Principal and interest unlocking at each maturity milestone
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-5 pb-4">
            <div className="h-[300px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={maturityTimeline}
                  margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8F0"
                  />
                  <XAxis
                    dataKey="yearLabel"
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={{ stroke: "#E2E8F0" }}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={formatCompactINR}
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    width={68}
                  />
                  <Tooltip
                    content={<LadderTimelineTooltip />}
                    cursor={{ fill: "#F1F5F9" }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                  />
                  <Bar
                    dataKey="principalMaturing"
                    name="Principal"
                    stackId="ladder"
                    fill="#1F3A5F"
                    radius={[0, 0, 4, 4]}
                    maxBarSize={56}
                  />
                  <Bar
                    dataKey="interestMaturing"
                    name="Interest"
                    stackId="ladder"
                    fill="#16A36A"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Ladder vs. Single Lump-Sum Comparison Card */}
        <Card className="border border-border bg-card shadow-xs ring-0 lg:col-span-5">
          <CardHeader className="border-b border-border/70 pb-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Scale className="size-4" />
              </span>
              <div>
                <CardTitle className="text-base font-semibold text-foreground">
                  Ladder vs. Single Lump-Sum FD
                </CardTitle>
                <CardDescription className="text-xs text-muted-foreground">
                  Liquidity vs. locking {formatINR(summary.totalPrincipal)} for{" "}
                  {formatTenureYears(lumpSumComparison.lumpSumTenureYears)} @{" "}
                  {formatPercent(lumpSumComparison.lumpSumRate)}
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-5 pb-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-xl border border-primary/25 bg-primary/4 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                    FD Ladder Plan
                  </span>
                  <Badge variant="secondary" className="text-[11px] font-medium">
                    {summary.liquidityEventsCount}{" "}
                    {summary.liquidityEventsCount === 1
                      ? "unlock event"
                      : "unlock events"}
                  </Badge>
                </div>
                <p className="mt-2 text-xl font-bold text-primary tabular-nums">
                  {formatINR(summary.totalFinalValue, 2)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                  Interest earned:{" "}
                  <span className="font-semibold text-accent-growth">
                    +{formatINR(summary.totalInterest, 2)}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-border bg-background/70 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Single Lump-Sum FD
                  </span>
                  <Badge variant="outline" className="text-[11px] font-medium">
                    1 unlock at Year {lumpSumComparison.lumpSumTenureYears}
                  </Badge>
                </div>
                <p className="mt-2 text-xl font-bold text-foreground tabular-nums">
                  {formatINR(lumpSumComparison.lumpSumMaturityValue, 2)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                  Interest earned:{" "}
                  <span className="font-semibold text-foreground">
                    +{formatINR(lumpSumComparison.lumpSumInterest, 2)}
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
              <p className="font-semibold text-foreground">
                Liquidity vs. Return Trade-off
              </p>
              <p className="mt-1 tabular-nums">
                {isPositiveDiff ? (
                  <>
                    This ladder earns{" "}
                    <strong className="text-accent-growth">
                      +{formatINR(absInterestDiff, 2)}
                    </strong>{" "}
                    ({formatPercent(Math.abs(lumpSumComparison.differencePercent))})
                    more interest than a single{" "}
                    {formatTenureYears(lumpSumComparison.lumpSumTenureYears)} FD,
                    while providing {summary.liquidityEventsCount} scheduled{" "}
                    {summary.liquidityEventsCount === 1 ? "maturity" : "maturities"}.
                  </>
                ) : (
                  <>
                    Staggered liquidity costs{" "}
                    <strong className="text-foreground">
                      {formatINR(absInterestDiff, 2)}
                    </strong>{" "}
                    ({formatPercent(Math.abs(lumpSumComparison.differencePercent))})
                    less interest than locking the full corpus for{" "}
                    {formatTenureYears(lumpSumComparison.lumpSumTenureYears)}, in
                    exchange for {summary.liquidityEventsCount} penalty-free
                    cash-flow{" "}
                    {summary.liquidityEventsCount === 1 ? "milestone" : "milestones"}.
                  </>
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Ladder Rungs Breakdown Table */}
      <Card className="border border-border bg-card shadow-xs ring-0">
        <CardHeader className="border-b border-border/70 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ArrowRight className="size-4" />
            </span>
            <div>
              <CardTitle className="text-base font-semibold text-foreground">
                Ladder Rungs Breakdown
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Detailed principal, rate, maturity milestone, and yield per rung
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                  Rung #
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Principal
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Tenure
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Rate (p.a.)
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Maturity Year
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Interest Earned
                </TableHead>
                {result.reinvestOnMaturity ? (
                  <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                    Reinvested Interest
                  </TableHead>
                ) : null}
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Maturity / Final Value
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rungs.map((rung) => (
                <TableRow key={rung.rungNumber}>
                  <TableCell className="px-4 py-3 font-medium text-foreground">
                    {rung.label}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right text-foreground tabular-nums">
                    {formatINR(rung.principal, 2)}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                    {formatTenureYears(rung.tenureYears)}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right text-foreground tabular-nums">
                    {formatPercent(rung.annualRate)}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                    Year {rung.maturityYear}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right font-semibold text-accent-growth tabular-nums">
                    +{formatINR(rung.initialInterest, 2)}
                  </TableCell>
                  {result.reinvestOnMaturity ? (
                    <TableCell className="px-4 py-3 text-right font-medium text-accent-growth tabular-nums">
                      {rung.reinvestedYears > 0
                        ? `+${formatINR(rung.reinvestmentInterest, 2)}`
                        : "—"}
                    </TableCell>
                  ) : null}
                  <TableCell className="px-4 py-3 text-right font-bold text-primary tabular-nums">
                    {formatINR(rung.finalValue, 2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" />
        <span>
          Estimated returns based on standard compounding/simple interest
          formulas; actual bank payouts may vary.
        </span>
      </p>
    </section>
  );
}
