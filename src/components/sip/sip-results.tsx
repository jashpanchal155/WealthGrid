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
import { SipDonutChart, SipGrowthChart } from "@/components/sip/sip-charts";
import { cn } from "cn";
import {
  calculateSingleSip,
  calculateSipPortfolio,
  type SipItemResult,
  type SipPortfolioResult,
} from "@/lib/finance/sip";
import { formatINR } from "@/lib/format";

interface SipKpiRowProps {
  totalInvested: number;
  estimatedReturns: number;
  totalMaturityValue: number;
  investedLabel?: string;
  returnsLabel?: string;
  maturityLabel?: string;
  maturityCaption: string;
}

function SipKpiRow({
  totalInvested,
  estimatedReturns,
  totalMaturityValue,
  investedLabel = "Total Invested",
  returnsLabel = "Estimated Returns",
  maturityLabel = "Total Maturity",
  maturityCaption,
}: SipKpiRowProps) {
  const wealthMultiplier =
    totalInvested > 0
      ? (totalMaturityValue / totalInvested).toFixed(2)
      : "0.00";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {/* Card 1: Total Invested */}
      <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#1F3A5F] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:border-t-[#4F83BA] dark:bg-[#111E33]">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
            {investedLabel}
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F3A5F]/10 text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]">
            <Landmark className="size-4" />
          </span>
        </div>
        <p className="text-lg font-extrabold tracking-tight text-[#1F3A5F] tabular-nums xl:text-xl dark:text-slate-100">
          {formatINR(totalInvested)}
        </p>
        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          Total principal
        </p>
      </div>

      {/* Card 2: Estimated Returns */}
      <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#16A36A] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(22,163,106,0.12)] dark:border-[#223654] dark:border-t-[#22C55E] dark:bg-[#111E33]">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
            {returnsLabel}
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/12 text-[#16A36A] dark:bg-[#16A36A]/15 dark:text-[#34D399]">
            <TrendingUp className="size-4" />
          </span>
        </div>
        <p className="text-lg font-extrabold tracking-tight text-[#16A36A] tabular-nums xl:text-xl dark:text-[#34D399]">
          +{formatINR(estimatedReturns)}
        </p>
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Wealth gained
          </span>
          <span className="rounded-full bg-[#16A36A]/12 px-2 py-0.5 text-[10.5px] font-bold text-[#128556] tabular-nums dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            {wealthMultiplier}x
          </span>
        </div>
      </div>

      {/* Card 3: Total Maturity (Airy Light Emerald Card) */}
      <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-[#16A36A]/30 border-t-[3px] border-t-[#16A36A] bg-gradient-to-br from-[#EFFAF4] to-[#F7FCFA] p-4 shadow-[0_6px_20px_-8px_rgba(22,163,106,0.12)] dark:border-[#16A36A]/35 dark:border-t-[#22C55E] dark:from-[#0E2623] dark:to-[#111E33]">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold text-[#128556] dark:text-[#34D399]">
            {maturityLabel}
          </span>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/15 text-[#128556] dark:bg-[#16A36A]/20 dark:text-[#4ADE80]">
            <Wallet className="size-4" />
          </span>
        </div>
        <p className="text-lg font-extrabold tracking-tight text-[#0F172A] tabular-nums xl:text-xl dark:text-slate-100">
          {formatINR(totalMaturityValue)}
        </p>
        <span className="w-fit rounded-full border border-[#16A36A]/25 bg-white/90 px-2.5 py-0.5 text-[11px] font-medium text-[#128556] tabular-nums dark:border-[#16A36A]/35 dark:bg-[#111E33] dark:text-[#4ADE80]">
          {maturityCaption}
        </span>
      </div>
    </div>
  );
}

interface SipItemResultsPanelProps {
  item: SipItemResult;
  chartId: string;
}

export function SipItemResultsPanel({
  item,
  chartId,
}: SipItemResultsPanelProps) {
  const baselineBreakdown = React.useMemo(() => {
    if (!item.stepUpEnabled || item.stepUpAmount <= 0) {
      return undefined;
    }

    return calculateSingleSip({
      id: item.id,
      name: item.name,
      monthlyInvestment: item.monthlyInvestment,
      expectedAnnualReturn: item.expectedAnnualReturn,
      tenureYears: item.tenureYears,
      stepUpEnabled: false,
      stepUpAmount: 0,
    }).yearlyBreakdown;
  }, [item]);

  return (
    <div className="flex h-full flex-col gap-4">
      <SipKpiRow
        totalInvested={item.totalInvested}
        estimatedReturns={item.estimatedReturns}
        totalMaturityValue={item.maturityValue}
        maturityCaption={`At Yr ${item.tenureYears}`}
      />

      <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
        <SipDonutChart
          gradientId={chartId}
          totalInvested={item.totalInvested}
          estimatedReturns={item.estimatedReturns}
          totalMaturityValue={item.maturityValue}
          subtitle="Principal vs. wealth gained"
          chartHeight={190}
          className="min-h-[344px]"
        />
        <SipGrowthChart
          chartId={chartId}
          breakdown={item.yearlyBreakdown}
          baselineBreakdown={baselineBreakdown}
          maxTenureYears={item.tenureYears}
          subtitle={`Corpus path to Yr ${item.tenureYears}`}
          chartHeight={190}
          className="min-h-[344px]"
        />
      </div>
    </div>
  );
}

interface SipCombinedOverviewProps {
  portfolio: SipPortfolioResult;
}

export function SipCombinedOverview({ portfolio }: SipCombinedOverviewProps) {
  const [selectedScheduleId, setSelectedScheduleId] =
    React.useState<string>("combined");
  const [scheduleExpanded, setScheduleExpanded] =
    React.useState<boolean>(false);

  const selectedItem =
    selectedScheduleId === "combined"
      ? null
      : (portfolio.items.find((item) => item.id === selectedScheduleId) ?? null);

  const activeRows = selectedItem
    ? selectedItem.yearlyBreakdown
    : portfolio.combinedYearlyBreakdown;

  const activeFundId = selectedItem ? selectedItem.id : "combined";

  const fundWord = portfolio.items.length === 1 ? "Mutual Fund" : "Mutual Funds";
  const yearWord = portfolio.maxTenureYears === 1 ? "Year" : "Years";
  const shortFundWord = portfolio.items.length === 1 ? "fund" : "funds";

  const combinedBaselineBreakdown = React.useMemo(() => {
    const hasStepUp = portfolio.items.some(
      (item) => item.stepUpEnabled && item.stepUpAmount > 0
    );
    if (!hasStepUp) return undefined;

    return calculateSipPortfolio(
      portfolio.items.map((item) => ({
        id: item.id,
        name: item.name,
        monthlyInvestment: item.monthlyInvestment,
        expectedAnnualReturn: item.expectedAnnualReturn,
        tenureYears: item.tenureYears,
        stepUpEnabled: false,
        stepUpAmount: 0,
      }))
    ).combinedYearlyBreakdown;
  }, [portfolio.items]);

  return (
    <section
      aria-label="Combined Portfolio Overview"
      className="mt-4 border-t-2 border-slate-200/80 pt-8 pb-12 dark:border-[#223654]"
    >
      {/* Combined Portfolio Overview Card */}
      <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]">
        {/* Solid Navy Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F3A5F]/40 bg-[#284B7B] px-6 py-4 dark:border-[#284366] dark:bg-[#193152]">
          <div className="flex items-center gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#16A36A] shadow-xs dark:bg-[#111E33] dark:text-[#22C55E]">
              <Layers className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                Combined Portfolio Overview
              </h2>
              <p className="mt-0.5 text-xs text-slate-200/85">
                Aggregated performance across all active SIPs.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F3A5F] shadow-xs tabular-nums dark:border dark:border-[#2C466B] dark:bg-[#111E33] dark:text-slate-100">
            {portfolio.items.length} {fundWord} &middot; Up to{" "}
            {portfolio.maxTenureYears} {yearWord}
          </span>
        </div>

        <div className="space-y-6 bg-slate-50/40 p-5 sm:p-6 dark:bg-[#0E192B]/60">
          {/* Compact Combined Totals Bar */}
          <SipKpiRow
            totalInvested={portfolio.totalInvested}
            estimatedReturns={portfolio.estimatedReturns}
            totalMaturityValue={portfolio.totalMaturityValue}
            investedLabel="Combined Invested"
            returnsLabel="Combined Estimated Returns"
            maturityLabel="Combined Maturity Value"
            maturityCaption={`At Yr ${portfolio.maxTenureYears} · ${portfolio.items.length} ${shortFundWord}`}
          />

          {/* 2 Large Combined Portfolio Graphs */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
            <SipDonutChart
              gradientId="combined"
              totalInvested={portfolio.totalInvested}
              estimatedReturns={portfolio.estimatedReturns}
              totalMaturityValue={portfolio.totalMaturityValue}
              title="Combined Invested vs. Returns"
              subtitle="Total capital contribution compared with combined returns"
              chartHeight={230}
              className="min-h-[380px]"
            />
            <SipGrowthChart
              chartId="combined"
              breakdown={portfolio.combinedYearlyBreakdown}
              baselineBreakdown={combinedBaselineBreakdown}
              maxTenureYears={portfolio.maxTenureYears}
              title="Combined Year-by-Year Portfolio Growth"
              subtitle={`Corpus path to Yr ${portfolio.maxTenureYears}`}
              chartHeight={230}
              className="min-h-[380px]"
            />
          </div>
        </div>
      </div>

      {/* Clean Collapsible Year-by-Year Schedule Accordion */}
      <div className="space-y-4">
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]">
          {/* Deep Navy Header Bar (#284B7B matching SIP 1 Card) */}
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
                  Year-by-Year Projection Schedule
                </h3>
                <p className="mt-0.5 text-xs text-slate-200/85">
                  Annual cumulative investment, returns, and portfolio value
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
              {/* Fund Selector Tabs (when 2+ SIPs exist) */}
              {portfolio.items.length >= 2 ? (
                <div
                  role="tablist"
                  aria-label="Filter year-by-year projection by fund"
                  className="flex items-center gap-2 overflow-x-auto border-b border-slate-200/80 bg-[#F8FAFC] px-6 py-2.5 dark:border-[#223654] dark:bg-[#0E192B]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeFundId === "combined"}
                    onClick={() => setSelectedScheduleId("combined")}
                    className={
                      activeFundId === "combined"
                        ? "shrink-0 rounded-full bg-[#16A36A] px-3.5 py-1 text-xs font-semibold text-white shadow-xs"
                        : "shrink-0 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-xs font-semibold text-[#1F3A5F] transition-colors hover:bg-[#EEF5FC] dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200 dark:hover:bg-[#1E324F]"
                    }
                  >
                    All SIPs Combined
                  </button>
                  {portfolio.items.map((item) => {
                    const isActive = activeFundId === item.id;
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

              {/* Responsive Projection Table */}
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
                          <span>Total Invested</span>
                        </span>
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
                          <span>Est. Returns</span>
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
                          <span>Total Value</span>
                        </span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#223654]">
                    {activeRows.map((row, idx) => {
                      const isFinalRow = idx === activeRows.length - 1;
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
                              Year {row.year}
                            </span>
                            {isFinalRow ? (
                              <span className="ml-2 inline-flex items-center rounded-full border border-[#16A36A]/25 bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#111E33] dark:text-[#4ADE80]">
                                Maturity
                              </span>
                            ) : null}
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-right">
                            <span className="text-sm font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-200">
                              {formatINR(row.invested)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-6 py-3.5 text-right">
                            <span className="inline-flex items-center rounded-full bg-[#16A36A]/[0.09] px-2.5 py-0.5 text-sm font-semibold text-[#128556] tabular-nums dark:bg-[#16A36A]/20 dark:text-[#4ADE80]">
                              +{formatINR(row.returns)}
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
            SIP projections assume beginning-of-month installments compounded
            monthly at the expected annual return rate. Mutual fund returns are
            market-linked and not guaranteed.
          </span>
        </p>
      </div>
    </section>
  );
}
