import {
  ArrowUpRight,
  Banknote,
  Info,
  Landmark,
  Percent,
  TrendingUp,
} from "lucide-react";
import { FDCharts } from "@/components/calculator/fd-charts";
import { FDTables } from "@/components/calculator/fd-tables";
import { SavePlanDialog } from "@/components/plans/save-plan-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatINR, formatPercent } from "@/lib/format";
import type { PortfolioCalculationResult } from "@/lib/finance/types";
import {
  FREQUENCY_LABELS,
  type IndependentFDFormValues,
} from "@/lib/schemas/fd-schema";
import type { SavedPlanRecord } from "@/lib/schemas/saved-plan-schema";

interface FDResultsSummaryProps {
  portfolio: PortfolioCalculationResult;
  submittedPayload?: IndependentFDFormValues | null;
  onPlanSaved?: (saved: SavedPlanRecord) => void;
}

export function FDResultsSummary({
  portfolio,
  submittedPayload,
  onPlanSaved,
}: FDResultsSummaryProps) {
  const { summary, results } = portfolio;
  const defaultSaveTitle = `Independent FD Plan — ${summary.fdCount} ${
    summary.fdCount === 1 ? "Deposit" : "Deposits"
  }`;

  return (
    <section aria-label="Calculated Fixed Deposit Results" className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            Portfolio Returns Summary
          </h2>
          <p className="text-sm text-muted-foreground">
            Calculated across {summary.fdCount} Fixed{" "}
            {summary.fdCount === 1 ? "Deposit" : "Deposits"}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Badge
            variant="secondary"
            className="bg-accent-growth/10 text-accent-growth font-medium"
          >
            Calculated
          </Badge>
          {submittedPayload ? (
            <SavePlanDialog
              planData={{
                mode: "independent",
                payload: submittedPayload,
                summaryPrincipal: summary.totalPrincipal,
                summaryInterest: summary.totalInterest,
                summaryMaturity: summary.totalMaturityValue,
                defaultTitle: defaultSaveTitle,
              }}
              onSaved={onPlanSaved}
            />
          ) : null}
        </div>
      </div>

      {/* 4-Card Portfolio Summary KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border border-border bg-card shadow-xs ring-0">
          <CardContent className="space-y-2 pt-5 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Total Principal Invested</span>
              <Landmark className="size-4 text-primary/70" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatINR(summary.totalPrincipal, 2)}
            </p>
            <p className="text-xs text-muted-foreground">
              Across {summary.fdCount}{" "}
              {summary.fdCount === 1 ? "deposit" : "deposits"}
            </p>
          </CardContent>
        </Card>

        <Card className="border border-accent-growth/30 bg-card shadow-xs ring-0">
          <CardContent className="space-y-2 pt-5 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Total Interest Earned</span>
              <TrendingUp className="size-4 text-accent-growth" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-accent-growth tabular-nums">
              {formatINR(summary.totalInterest, 2)}
            </p>
            <p className="text-xs text-muted-foreground">
              Combined pre-tax interest gain
            </p>
          </CardContent>
        </Card>

        <Card className="border border-primary/30 bg-card shadow-xs ring-0">
          <CardContent className="space-y-2 pt-5 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Total Maturity / Value Received</span>
              <Banknote className="size-4 text-primary" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-primary tabular-nums">
              {formatINR(summary.totalMaturityValue, 2)}
            </p>
            <p className="text-xs text-muted-foreground">
              Principal + cumulative &amp; payout interest
            </p>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card shadow-xs ring-0">
          <CardContent className="space-y-2 pt-5 pb-5">
            <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
              <span>Weighted Avg. Rate</span>
              <Percent className="size-4 text-primary/70" />
            </div>
            <p className="text-2xl font-bold tracking-tight text-foreground tabular-nums">
              {formatPercent(summary.weightedAverageRate)}
            </p>
            <p className="flex items-center gap-1 text-xs font-medium text-accent-growth tabular-nums">
              <ArrowUpRight className="size-3.5" />
              <span>Overall return: +{formatPercent(summary.overallReturnPercent)}</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Visual Analysis Charts */}
      <FDCharts results={results} />

      {/* Side-by-Side Comparison & Year-by-Year Growth Schedule */}
      <FDTables results={results} />

      {/* Per-FD Breakdown Cards */}
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-foreground">
          Individual Deposit Breakdown
        </h3>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {results.map((fd, index) => {
            const isCumulative = fd.input.interestType === "cumulative";
            const frequencyLabel = isCumulative
              ? `${FREQUENCY_LABELS[fd.input.compoundingFrequency]} compounding`
              : `${FREQUENCY_LABELS[fd.input.payoutFrequency]} payout`;
            const durationLabel = `${fd.input.duration} ${
              fd.input.durationUnit === "months"
                ? fd.input.duration === 1
                  ? "Month"
                  : "Months"
                : fd.input.duration === 1
                  ? "Year"
                  : "Years"
            }`;

            return (
              <Card
                key={fd.id}
                className="border border-border bg-card shadow-xs ring-0"
              >
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 border-b border-border/70 pb-3.5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-primary text-primary-foreground font-semibold">
                        FD #{index + 1}
                      </Badge>
                      <CardTitle className="text-base font-semibold text-foreground">
                        {fd.name}
                      </CardTitle>
                    </div>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {durationLabel} @ {formatPercent(fd.input.annualRate)} p.a.
                    </p>
                  </div>

                  <Badge
                    variant="outline"
                    className="border-border bg-muted/50 text-xs font-medium text-foreground"
                  >
                    {isCumulative ? "Cumulative" : "Non-cumulative"} &bull;{" "}
                    {frequencyLabel}
                  </Badge>
                </CardHeader>

                <CardContent className="space-y-4 pt-4 pb-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Principal</p>
                      <p className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
                        {formatINR(fd.principal, 2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Total Interest Earned
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-accent-growth tabular-nums">
                        +{formatINR(fd.totalInterest, 2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        {isCumulative ? "Maturity Amount" : "Maturity Principal"}
                      </p>
                      <p className="mt-0.5 text-base font-bold text-primary tabular-nums">
                        {formatINR(fd.maturityAmount, 2)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Effective Annual Yield
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
                        {formatPercent(fd.effectiveAnnualYield)}
                      </p>
                    </div>
                  </div>

                  {!isCumulative && fd.periodicPayout !== null ? (
                    <>
                      <Separator />
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/50 px-3 py-2.5 text-xs">
                        <div>
                          <span className="text-muted-foreground">
                            Periodic Interest Payout:{" "}
                          </span>
                          <strong className="font-semibold text-accent-growth tabular-nums">
                            {formatINR(fd.periodicPayout, 2)}
                          </strong>
                          {fd.payoutCount !== null ? (
                            <span className="text-muted-foreground tabular-nums">
                              {" "}
                              ({fd.payoutCount}{" "}
                              {fd.payoutCount === 1 ? "payout" : "payouts"})
                            </span>
                          ) : null}
                        </div>
                        <div className="text-muted-foreground">
                          Total Value:{" "}
                          <strong className="font-semibold text-foreground tabular-nums">
                            {formatINR(fd.totalValueReceived, 2)}
                          </strong>
                        </div>
                      </div>
                    </>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Estimate Disclaimer */}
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
