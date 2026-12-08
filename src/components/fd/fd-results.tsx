"use client";

import * as React from "react";
import {
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Info,
  Landmark,
  Layers,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { FdDonutChart, FdGrowthChart } from "@/components/fd/fd-charts";
import { cn } from "cn";
import {
  calculateFD,
  type CombinedFDResult,
  type FDItemResult,
} from "@/lib/finance/fd";
import { formatINR, formatPercent } from "@/lib/format";

interface FdKpiRowProps {
  totalPrincipal: number;
  totalInterest: number;
  totalMaturityValue: number;
  yieldPercent: number;
  yieldBadgeSuffix?: string;
  principalLabel?: string;
  interestLabel?: string;
  maturityLabel?: string;
  maturityCaption: string;
}

function FdKpiRow({
  totalPrincipal,
  totalInterest,
  totalMaturityValue,
  yieldPercent,
  yieldBadgeSuffix = "APY",
  principalLabel = "Total Deposit",
  interestLabel = "Total Interest",
  maturityLabel = "Maturity Value",
  maturityCaption,
}: FdKpiRowProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:gap-4">
      {/* Card 1: Total Deposit */}
      <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#1F3A5F] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:border-t-[#4F83BA] dark:bg-[#111E33]">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
            {principalLabel}
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F3A5F]/10 text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]">
            <Landmark className="size-4" />
          </span>
        </div>
        <p className="text-base font-extrabold leading-snug tracking-tight text-[#1F3A5F] tabular-nums sm:text-[15px] xl:text-[17px] dark:text-slate-100">
          {formatINR(totalPrincipal)}
        </p>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Lump-sum principal
        </p>
      </div>

      {/* Card 2: Total Interest */}
      <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#16A36A] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(22,163,106,0.12)] dark:border-[#223654] dark:border-t-[#22C55E] dark:bg-[#111E33]">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
            {interestLabel}
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/12 text-[#16A36A] dark:bg-[#16A36A]/15 dark:text-[#34D399]">
            <TrendingUp className="size-4" />
          </span>
        </div>
        <p className="text-base font-extrabold leading-snug tracking-tight text-[#16A36A] tabular-nums sm:text-[15px] xl:text-[17px] dark:text-[#34D399]">
          +{formatINR(totalInterest)}
        </p>
        <span className="w-fit whitespace-nowrap rounded-full border border-[#16A36A]/25 bg-[#EFFAF4] px-2.5 py-0.5 text-[11px] font-semibold text-[#128556] tabular-nums dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
          {formatPercent(yieldPercent, 2)} Effective {yieldBadgeSuffix}
        </span>
      </div>

      {/* Card 3: Maturity Value (Airy Light Emerald Card) */}
      <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-[#16A36A]/30 border-t-[3px] border-t-[#16A36A] bg-gradient-to-br from-[#EFFAF4] to-[#F7FCFA] p-4 shadow-[0_6px_20px_-8px_rgba(22,163,106,0.12)] dark:border-[#16A36A]/35 dark:border-t-[#22C55E] dark:from-[#0E2623] dark:to-[#111E33]">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold text-[#128556] dark:text-[#34D399]">
            {maturityLabel}
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/15 text-[#128556] dark:bg-[#16A36A]/20 dark:text-[#4ADE80]">
            <Wallet className="size-4" />
          </span>
        </div>
        <p className="text-base font-extrabold leading-snug tracking-tight text-[#0F172A] tabular-nums sm:text-[15px] xl:text-[17px] dark:text-slate-100">
          {formatINR(totalMaturityValue)}
        </p>
        <span className="w-fit rounded-full border border-[#16A36A]/25 bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-[#128556] tabular-nums dark:border-[#16A36A]/35 dark:bg-[#111E33] dark:text-[#4ADE80]">
          {maturityCaption}
        </span>
      </div>
    </div>
  );
}

interface FdItemResultsPanelProps {
  item: FDItemResult;
  chartId: string;
}

export function FdItemResultsPanel({ item, chartId }: FdItemResultsPanelProps) {
  const baselineYearlyValues = React.useMemo(() => {
    if (!item.isSeniorCitizen) return undefined;
    return calculateFD({
      id: item.id,
      name: item.name,
      principal: item.principal,
      interestRate: item.interestRate,
      tenureYears: item.tenureYears,
      compounding: item.compounding,
      isSeniorCitizen: false,
    }).yearlySchedule.map((row) => row.totalValue);
  }, [item]);

  return (
    <div className="flex h-full flex-col gap-4">
      <FdKpiRow
        totalPrincipal={item.principal}
        totalInterest={item.totalInterest}
        totalMaturityValue={item.maturityValue}
        yieldPercent={item.apyPercent}
        maturityCaption={`Matures · ${item.maturityDateLabel}`}
      />

      <div className="grid flex-1 grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
        <FdDonutChart
          gradientId={chartId}
          totalPrincipal={item.principal}
          totalInterest={item.totalInterest}
          totalMaturityValue={item.maturityValue}
          subtitle="Deposit vs. interest earned"
          chartHeight={190}
          className="min-h-[344px]"
        />
        <FdGrowthChart
          chartId={chartId}
          schedule={item.yearlySchedule}
          baselineYearlyValues={baselineYearlyValues}
          maxTenureYears={item.tenureYears}
          subtitle="Value vs. deposit"
          chartHeight={190}
          className="min-h-[344px]"
        />
      </div>
    </div>
  );
}

interface FdCombinedOverviewProps {
  portfolio: CombinedFDResult;
}

export function FdCombinedOverview({ portfolio }: FdCombinedOverviewProps) {
  const [selectedScheduleId, setSelectedScheduleId] =
    React.useState<string>("combined");
  const [scheduleExpanded, setScheduleExpanded] =
    React.useState<boolean>(false);

  const selectedItem =
    selectedScheduleId === "combined"
      ? null
      : (portfolio.items.find((item) => item.id === selectedScheduleId) ?? null);

  const activeRows = selectedItem
    ? selectedItem.yearlySchedule
    : portfolio.yearlySchedule;

  const activeFdId = selectedItem ? selectedItem.id : "combined";

  const fdWord =
    portfolio.items.length === 1 ? "Fixed Deposit" : "Fixed Deposits";
  const shortFdWord = portfolio.items.length === 1 ? "FD" : "FDs";
  const tenureDisplay = Number.isInteger(portfolio.maxTenureYears)
    ? `${portfolio.maxTenureYears}`
    : portfolio.maxTenureYears.toFixed(1);
  const yearWord = portfolio.maxTenureYears === 1 ? "Year" : "Years";
  const showCombinedSummary = portfolio.items.length >= 2;

  return (
    <section
      aria-label={
        showCombinedSummary
          ? "Combined FD Portfolio Overview"
          : "Year-by-Year Compounding Schedule"
      }
      className={cn(
        "mt-4 pb-12",
        showCombinedSummary
          ? "border-t-2 border-slate-200/80 pt-8 dark:border-[#223654]"
          : "pt-2"
      )}
    >
      {showCombinedSummary ? (
        <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]">
          {/* Solid Navy Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F3A5F]/40 bg-[#284B7B] px-6 py-4 dark:border-[#284366] dark:bg-[#193152]">
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#16A36A] shadow-xs dark:bg-[#111E33] dark:text-[#22C55E]">
                <Layers className="size-5" />
              </span>
              <div>
                <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                  Combined FD Portfolio Overview
                </h2>
                <p className="mt-0.5 text-xs text-slate-200/85">
                  Aggregated maturity value, effective yield, and compounding
                  path across all active deposits.
                </p>
              </div>
            </div>

            <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F3A5F] shadow-xs tabular-nums dark:border dark:border-[#2C466B] dark:bg-[#111E33] dark:text-slate-100">
              {portfolio.items.length} {fdWord} &middot; Up to {tenureDisplay}{" "}
              {yearWord}
            </span>
          </div>

          <div className="space-y-6 bg-slate-50/40 p-5 sm:p-6 dark:bg-[#0E192B]/60">
            {/* Combined Totals Bar */}
            <FdKpiRow
              totalPrincipal={portfolio.totalPrincipal}
              totalInterest={portfolio.totalInterest}
              totalMaturityValue={portfolio.totalMaturityValue}
              yieldPercent={portfolio.weightedAvgYield}
              yieldBadgeSuffix="Avg APY"
              principalLabel="Combined Deposit"
              interestLabel="Combined Interest"
              maturityLabel="Combined Maturity"
              maturityCaption={`Matures · ${portfolio.finalMaturityDateLabel} · ${portfolio.items.length} ${shortFdWord}`}
            />

            {/* 2 Large Combined Portfolio Graphs */}
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
              <FdDonutChart
                gradientId="combined"
                totalPrincipal={portfolio.totalPrincipal}
                totalInterest={portfolio.totalInterest}
                totalMaturityValue={portfolio.totalMaturityValue}
                title="Combined Principal vs. Interest"
                subtitle="Total lump-sum capital compared with combined interest"
                chartHeight={230}
                className="min-h-[380px]"
              />
              <FdGrowthChart
                chartId="combined"
                schedule={portfolio.yearlySchedule}
                baselineYearlyValues={portfolio.combinedBaselineValues}
                maxTenureYears={portfolio.maxTenureYears}
                title="Combined Year-by-Year FD Growth"
                subtitle={`Combined compounding path to Yr ${tenureDisplay}`}
                chartHeight={230}
                className="min-h-[380px]"
              />
            </div>
          </div>
        </div>
      ) : null}

      {/* Clean Collapsible Year-by-Year Compounding Schedule Accordion */}
      <div className="space-y-4">
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]">
          {/* Deep Navy Header Bar (#284B7B matching FD Input Card) */}
          <div
            className={cn(
              "flex flex-wrap items-center justify-between gap-4 bg-[#284B7B] px-5 py-3.5 dark:bg-[#193152]",
              scheduleExpanded &&
                "border-b border-[#1F3A5F]/40 dark:border-[#284366]"
            )}
          >
            <div className="flex items-center gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#16A36A] shadow-xs dark:bg-[#111E33] dark:text-[#22C55E]">
                <CalendarClock className="size-5" />
              </span>
              <div>
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  Year-by-Year Compounding Schedule
                </h3>
                <p className="mt-0.5 text-xs text-slate-200/85">
                  Annual principal, yearly interest earned, cumulative gain, and
                  closing FD balance
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-expanded={scheduleExpanded}
              onClick={() => setScheduleExpanded((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#1F3A5F] shadow-xs transition-all hover:bg-[#EFFAF4] hover:text-[#128556] dark:border dark:border-[#2C466B] dark:bg-[#111E33] dark:text-slate-100 dark:hover:bg-[#16263F] dark:hover:text-[#34D399]"
            >
              <span>
                {scheduleExpanded
                  ? "Hide Year-by-Year Schedule"
                  : "View Year-by-Year Schedule"}
              </span>
              {scheduleExpanded ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </button>
          </div>

          {scheduleExpanded ? (
            <div>
              {/* FD Selector Tabs (when 2+ FDs exist) */}
              {portfolio.items.length >= 2 ? (
                <div
                  role="tablist"
                  aria-label="Filter compounding schedule by FD"
                  className="flex items-center gap-2 overflow-x-auto border-b border-slate-200/80 bg-[#F8FAFC] px-6 py-2.5 dark:border-[#223654] dark:bg-[#0E192B]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeFdId === "combined"}
                    onClick={() => setSelectedScheduleId("combined")}
                    className={
                      activeFdId === "combined"
                        ? "shrink-0 rounded-full bg-[#16A36A] px-3.5 py-1 text-xs font-semibold text-white shadow-xs"
                        : "shrink-0 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-xs font-semibold text-[#1F3A5F] transition-colors hover:bg-[#EEF5FC] dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200 dark:hover:bg-[#1E324F]"
                    }
                  >
                    All FDs Combined
                  </button>
                  {portfolio.items.map((item) => {
                    const isActive = activeFdId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedScheduleId(item.id)}
                        className={
                          isActive
                            ? "shrink-0 rounded-full bg-[#16A36A] px-3.5 py-1 text-xs font-semibold text-white shadow-xs"
                            : "shrink-0 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-xs font-semibold text-[#1F3A5F] transition-colors hover:bg-[#EEF5FC] dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200 dark:hover:bg-[#1E324F]"
                        }
                      >
                        {item.name}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {/* Responsive Compounding Table */}
              <div className="w-full overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#1F3A5F]/12 bg-[#F4F8FC] dark:border-[#223654] dark:bg-[#16263F]">
                      <th
                        scope="col"
                        className="px-6 py-3.5 text-left text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        Year
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        <span className="inline-flex items-center justify-end gap-1.5">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]"
                          />
                          <span>Deposit</span>
                        </span>
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        Interest (Yr)
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                      >
                        <span className="inline-flex items-center justify-end gap-1.5">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-[#16A36A] dark:bg-[#22C55E]"
                          />
                          <span>Total Interest</span>
                        </span>
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#128556] dark:text-[#34D399]"
                      >
                        <span className="inline-flex items-center justify-end gap-1.5">
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full bg-[#128556] dark:bg-[#34D399]"
                          />
                          <span>Maturity Value</span>
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#223654]">
                    {activeRows.map((row, idx) => {
                      const isFinalRow = idx === activeRows.length - 1;
                      const yrLabel = Number.isInteger(row.year)
                        ? `${row.year}`
                        : row.year.toFixed(1);

                      return (
                        <tr
                          key={row.year}
                          className={
                            isFinalRow
                              ? "border-t-2 border-[#16A36A]/35 bg-gradient-to-r from-[#EFFAF4] to-[#E6F7EE] transition-colors hover:from-[#E6F7EE] hover:to-[#DCF4E7] dark:border-[#16A36A]/45 dark:from-[#0F2925] dark:to-[#12332B] dark:hover:from-[#12332B] dark:hover:to-[#153C32]"
                              : "transition-colors odd:bg-white even:bg-[#F9FBFD] hover:bg-[#EFFAF4]/75 dark:odd:bg-[#111E33] dark:even:bg-[#0E192B] dark:hover:bg-[#162B45]"
                          }
                        >
                          <td className="whitespace-nowrap px-6 py-3.5">
                            <span
                              className={cn(
                                "inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums",
                                isFinalRow
                                  ? "bg-[#16A36A] text-white"
                                  : "bg-[#EEF5FC] text-[#1F3A5F] dark:bg-[#16263F] dark:text-slate-100"
                              )}
                            >
                              Year {yrLabel}
                            </span>
                            {isFinalRow ? (
                              <span className="ml-2 inline-flex items-center rounded-full border border-[#16A36A]/25 bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#111E33] dark:text-[#4ADE80]">
                                Matured
                              </span>
                            ) : null}
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-right">
                            <span className="text-sm font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-200">
                              {formatINR(row.deposit)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-right">
                            <span className="text-sm font-medium text-slate-600 tabular-nums dark:text-slate-300">
                              +{formatINR(row.interestThisYear)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-right">
                            <span className="inline-flex items-center rounded-full bg-[#16A36A]/[0.09] px-2.5 py-0.5 text-sm font-semibold text-[#128556] tabular-nums dark:bg-[#16A36A]/20 dark:text-[#4ADE80]">
                              +{formatINR(row.cumulativeInterest)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-right">
                            <span
                              className={
                                isFinalRow
                                  ? "text-base font-extrabold text-[#128556] tabular-nums dark:text-[#34D399]"
                                  : "text-sm font-extrabold text-[#0F172A] tabular-nums dark:text-slate-100"
                              }
                            >
                              {formatINR(row.totalValue)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>

        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          <span>
            Cumulative Indian bank FDs typically compound quarterly and pay the
            maturity corpus at the end of tenure. Interest is taxable at slab
            rates; TDS of 10% (20% without PAN) applies if bank-wide interest
            exceeds ₹50,000/yr (₹1,00,000 for resident senior citizens).
          </span>
        </p>
      </div>
    </section>
  );
}
