"use client";

import * as React from "react";
import { Award, CalendarClock, Scale } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getFDDisplayLabel } from "@/lib/finance/chart-helpers";
import type { FDCalculationResult } from "@/lib/finance/types";
import { formatINR, formatPercent } from "@/lib/format";
import { FREQUENCY_LABELS } from "@/lib/schemas/fd-schema";

interface FDTablesProps {
  results: FDCalculationResult[];
}

function formatDurationLabel(fd: FDCalculationResult): string {
  const unit =
    fd.input.durationUnit === "months"
      ? fd.input.duration === 1
        ? "Month"
        : "Months"
      : fd.input.duration === 1
        ? "Year"
        : "Years";
  return `${fd.input.duration} ${unit}`;
}

export function FDTables({ results }: FDTablesProps) {
  const [selectedFdId, setSelectedFdId] = React.useState<string>(
    results[0]?.id ?? ""
  );

  if (results.length === 0) return null;

  const selectedIndex = Math.max(
    0,
    results.findIndex((item) => item.id === selectedFdId)
  );
  const selectedFd = results[selectedIndex] ?? results[0];
  const selectedLabel = getFDDisplayLabel(selectedFd, selectedIndex);

  const hasMultipleFds = results.length >= 2;
  const highestEffectiveYield = hasMultipleFds
    ? Math.max(...results.map((r) => r.effectiveAnnualYield))
    : null;

  return (
    <div className="space-y-6">
      {/* Side-by-Side FD Comparison Table */}
      <Card className="border border-border bg-card shadow-xs ring-0">
        <CardHeader className="border-b border-border/70 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Scale className="size-4" />
            </span>
            <div>
              <CardTitle className="text-base font-semibold text-foreground">
                Side-by-Side FD Comparison
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                Compare principal, tenure, total returns, and effective annual yield
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                  FD Name
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                  Mode &amp; Frequency
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Principal
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Rate (p.a.)
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Tenure
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Total Interest
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Maturity / Total Value
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Effective Yield
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((fd, index) => {
                const isCumulative = fd.input.interestType === "cumulative";
                const freqText = isCumulative
                  ? `${FREQUENCY_LABELS[fd.input.compoundingFrequency]} compounding`
                  : `${FREQUENCY_LABELS[fd.input.payoutFrequency]} payout`;
                const isBestYield =
                  highestEffectiveYield !== null &&
                  fd.effectiveAnnualYield === highestEffectiveYield;

                return (
                  <TableRow
                    key={fd.id}
                    className={isBestYield ? "bg-accent-growth/4" : undefined}
                  >
                    <TableCell className="px-4 py-3 font-medium text-foreground">
                      <div className="flex items-center gap-2">
                        <span>{getFDDisplayLabel(fd, index)}</span>
                        {isBestYield ? (
                          <Badge
                            variant="secondary"
                            className="gap-1 bg-accent-growth/15 text-accent-growth text-[11px] font-semibold"
                          >
                            <Award className="size-3" />
                            <span>Best Yield</span>
                          </Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-xs text-muted-foreground">
                      {isCumulative ? "Cumulative" : "Non-cumulative"} &bull;{" "}
                      {freqText}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right text-foreground tabular-nums">
                      {formatINR(fd.principal, 2)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right text-foreground tabular-nums">
                      {formatPercent(fd.input.annualRate)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                      {formatDurationLabel(fd)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right font-semibold text-accent-growth tabular-nums">
                      +{formatINR(fd.totalInterest, 2)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right font-bold text-primary tabular-nums">
                      {formatINR(fd.totalValueReceived, 2)}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right font-semibold text-foreground tabular-nums">
                      {formatPercent(fd.effectiveAnnualYield)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Year-by-Year Growth Schedule Table */}
      <Card className="border border-border bg-card shadow-xs ring-0">
        <CardHeader className="flex flex-col gap-3 border-b border-border/70 pb-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <CalendarClock className="size-4" />
            </span>
            <div>
              <CardTitle className="text-base font-semibold text-foreground">
                Year-by-Year Growth Schedule
              </CardTitle>
              <CardDescription className="text-xs text-muted-foreground">
                {selectedFd.input.interestType === "cumulative"
                  ? "Annual compounding progression through maturity"
                  : "Principal balance and cumulative interest paid out per period"}
              </CardDescription>
            </div>
          </div>

          {hasMultipleFds ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Inspect FD:
              </span>
              <Select
                value={selectedFd.id}
                onValueChange={(val) => {
                  if (val) setSelectedFdId(val);
                }}
              >
                <SelectTrigger
                  aria-label="Select Fixed Deposit schedule"
                  className="w-48 bg-card data-[size=default]:h-9"
                >
                  <SelectValue>{selectedLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent align="end">
                  {results.map((fd, index) => (
                    <SelectItem key={fd.id} value={fd.id}>
                      {getFDDisplayLabel(fd, index)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : (
            <Badge
              variant="outline"
              className="w-fit border-border bg-muted/40 text-xs font-medium text-foreground"
            >
              {selectedLabel}
            </Badge>
          )}
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableHead className="px-4 py-3 text-xs font-semibold text-muted-foreground">
                  Period
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Opening Balance
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Interest Earned
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Cumulative Interest
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">
                  Closing Balance
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {selectedFd.schedule.map((row) => (
                <TableRow key={row.periodLabel}>
                  <TableCell className="px-4 py-3 font-medium text-foreground">
                    {row.periodLabel}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right text-muted-foreground tabular-nums">
                    {formatINR(row.openingBalance, 2)}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right font-semibold text-accent-growth tabular-nums">
                    +{formatINR(row.interestEarned, 2)}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right text-foreground tabular-nums">
                    {formatINR(row.cumulativeInterest, 2)}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right font-bold text-primary tabular-nums">
                    {formatINR(row.closingBalance, 2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
