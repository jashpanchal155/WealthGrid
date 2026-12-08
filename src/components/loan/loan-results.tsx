"use client";

import * as React from "react";
import {
  AlertTriangle,
  Banknote,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  Layers,
  Percent,
  Wallet,
} from "lucide-react";
import { cn } from "cn";
import { LoanBalanceChart, LoanDonutChart } from "@/components/loan/loan-charts";
import {
  calculateCombinedLoans,
  calculateLoanItem,
  type CombinedLoanResult,
  type LoanItemResult,
} from "@/lib/finance/loan";
import { formatCompactINR, formatINR } from "@/lib/format";

interface LoanItemResultsPanelProps {
  result: LoanItemResult;
  chartId: string;
}

export function LoanItemResultsPanel({
  result,
  chartId,
}: LoanItemResultsPanelProps) {
  const baselineSchedule = React.useMemo(() => {
    if (
      !result.prepaymentEnabled ||
      result.annualPrepayment <= 0 ||
      result.isInfiniteTrap
    ) {
      return undefined;
    }

    return calculateLoanItem({
      id: result.id,
      name: result.name,
      driver: result.driver,
      loanAmount: result.loanAmount,
      interestRate: result.interestRate,
      tenureYears: result.tenureYears,
      monthlyEmiBudget: result.monthlyEmiBudget,
      prepaymentEnabled: false,
      annualPrepayment: 0,
    }).yearlySchedule;
  }, [result]);

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Top Section: 2×2 Grid of 4 Balanced KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* KPI 1: Monthly EMI */}
        <div className="flex min-h-[104px] min-w-0 flex-col justify-between rounded-2xl border border-[#16A36A]/30 border-t-[3px] border-t-[#16A36A] bg-gradient-to-br from-[#EFFAF4] to-[#F7FCFA] p-4 shadow-[0_6px_20px_-8px_rgba(22,163,106,0.12)] dark:border-[#16A36A]/35 dark:border-t-[#22C55E] dark:from-[#0E2623] dark:to-[#111E33]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-[#128556] dark:text-[#34D399]">
              Monthly EMI
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/15 text-[#128556] dark:bg-[#16A36A]/20 dark:text-[#4ADE80]">
              <Banknote className="size-3.5" />
            </span>
          </div>
          <p className="text-lg font-extrabold tracking-tight text-[#0F172A] tabular-nums xl:text-xl dark:text-slate-100">
            {result.isInfiniteTrap
              ? "—"
              : `${formatINR(result.monthlyEmi)} /mo`}
          </p>
          <p className="text-[11px] font-medium text-[#128556] tabular-nums dark:text-[#4ADE80]">
            {result.isInfiniteTrap
              ? `Min ${formatINR(result.minRequiredEmi)} required`
              : "Fixed monthly payment"}
          </p>
        </div>

        {/* KPI 2: Total Time */}
        <div className="flex min-h-[104px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#1F3A5F] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(31,58,95,0.10)] dark:border-[#223654] dark:border-t-[#4F83BA] dark:bg-[#111E33]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Time
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F3A5F]/10 text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]">
              <Clock className="size-3.5" />
            </span>
          </div>
          <p className="text-lg font-extrabold tracking-tight text-[#1F3A5F] tabular-nums xl:text-xl dark:text-slate-100">
            {result.isInfiniteTrap ? "—" : result.tenureLabel}
          </p>
          <span className="w-fit rounded-full border border-[#16A36A]/25 bg-[#EFFAF4] px-2.5 py-0.5 text-[11px] font-semibold text-[#128556] tabular-nums dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            {result.isInfiniteTrap
              ? "Adjust EMI or Tenure"
              : `Debt-Free · ${result.payoffDateLabel}`}
          </span>
        </div>

        {/* KPI 3: Total Interest */}
        <div className="flex min-h-[104px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#D97706] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(217,119,6,0.10)] dark:border-[#223654] dark:border-t-amber-400 dark:bg-[#111E33]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Interest
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#D97706]/12 text-[#D97706] dark:bg-amber-500/15 dark:text-amber-400">
              <Percent className="size-3.5" />
            </span>
          </div>
          <p className="text-lg font-extrabold tracking-tight text-[#D97706] tabular-nums xl:text-xl dark:text-amber-400">
            {result.isInfiniteTrap ? "—" : formatINR(result.totalInterest)}
          </p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Interest cost
            </span>
            <span className="rounded-full bg-[#D97706]/12 px-2 py-0.5 text-[10.5px] font-bold text-[#B45309] tabular-nums dark:border dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
              {result.isInfiniteTrap
                ? "—"
                : `${result.interestToPrincipalPercent}% of loan`}
            </span>
          </div>
        </div>

        {/* KPI 4: Total Payable */}
        <div className="flex min-h-[104px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#1F3A5F] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(31,58,95,0.10)] dark:border-[#223654] dark:border-t-[#4F83BA] dark:bg-[#111E33]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
              Total Payable
            </span>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1F3A5F]/10 text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]">
              <Wallet className="size-3.5" />
            </span>
          </div>
          <p className="text-lg font-extrabold tracking-tight text-[#0F172A] tabular-nums xl:text-xl dark:text-slate-100">
            {result.isInfiniteTrap ? "—" : formatINR(result.totalPayable)}
          </p>
          <p className="truncate text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400">
            Principal {formatCompactINR(result.loanAmount)} + Interest
          </p>
        </div>
      </div>

      {/* Bottom Row — 2 Side-by-Side Charts */}
      <div className="grid flex-1 grid-cols-1 items-stretch gap-4 sm:grid-cols-2">
        <LoanDonutChart
          gradientId={chartId}
          principalAmount={result.loanAmount}
          totalInterest={result.totalInterest}
          totalPayable={result.totalPayable}
          isEmpty={result.isInfiniteTrap}
          chartHeight={190}
          className="min-h-[344px]"
        />
        <LoanBalanceChart
          gradientId={`loan-grad-${chartId}`}
          startingPrincipal={result.loanAmount}
          schedule={result.yearlySchedule}
          baselineSchedule={baselineSchedule}
          isEmpty={result.isInfiniteTrap}
          chartHeight={190}
          className="min-h-[344px]"
        />
      </div>
    </div>
  );
}

interface LoanCombinedOverviewProps {
  portfolio: CombinedLoanResult;
}

export function LoanCombinedOverview({ portfolio }: LoanCombinedOverviewProps) {
  const [selectedLoanId, setSelectedLoanId] = React.useState<string>("combined");
  const [scheduleExpanded, setScheduleExpanded] = React.useState<boolean>(true);

  const hasMultipleLoans = portfolio.items.length >= 2;
  const selectedItem =
    !hasMultipleLoans
      ? (portfolio.items[0] ?? null)
      : selectedLoanId === "combined"
        ? null
        : (portfolio.items.find((item) => item.id === selectedLoanId) ?? null);

  const activeFundId =
    !hasMultipleLoans && portfolio.items[0]
      ? portfolio.items[0].id
      : selectedItem
        ? selectedItem.id
        : "combined";

  const activeRows = selectedItem
    ? selectedItem.yearlySchedule
    : portfolio.yearlySchedule;

  const interestOfPrincipalPct =
    portfolio.totalLoanAmount > 0
      ? Math.round((portfolio.totalInterest / portfolio.totalLoanAmount) * 100)
      : 0;

  const combinedBaselineSchedule = React.useMemo(() => {
    const hasPrepay = portfolio.items.some(
      (item) =>
        item.prepaymentEnabled &&
        item.annualPrepayment > 0 &&
        !item.isInfiniteTrap
    );
    if (!hasPrepay) return undefined;

    return calculateCombinedLoans(
      portfolio.items.map((item) => ({
        id: item.id,
        name: item.name,
        driver: item.driver,
        loanAmount: item.loanAmount,
        interestRate: item.interestRate,
        tenureYears: item.tenureYears,
        monthlyEmiBudget: item.monthlyEmiBudget,
        prepaymentEnabled: false,
        annualPrepayment: 0,
      }))
    ).yearlySchedule;
  }, [portfolio.items]);

  return (
    <div className="space-y-8 pb-10">
      {/* Combined Debt Overview (Visible when 2+ loans are active) */}
      {hasMultipleLoans ? (
        <section
          aria-label="Combined Debt Overview"
          className="mt-4 border-t-2 border-slate-200/80 pt-8 dark:border-[#223654]"
        >
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]">
            {/* Solid Navy Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F3A5F]/40 bg-[#284B7B] px-6 py-4 dark:border-[#284366] dark:bg-[#193152]">
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#16A36A] shadow-xs dark:bg-[#111E33] dark:text-[#22C55E]">
                  <Layers className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                    Combined Debt Overview
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-200/85">
                    Aggregated monthly commitment and payoff timeline across all
                    active loans.
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1F3A5F] shadow-xs tabular-nums dark:border dark:border-[#2C466B] dark:bg-[#111E33] dark:text-slate-100">
                {portfolio.items.length} Loans &middot; Debt-Free{" "}
                {portfolio.debtFreeDateLabel}
              </span>
            </div>

            <div className="space-y-6 bg-slate-50/40 p-5 sm:p-6 dark:bg-[#0E192B]/60">
              {portfolio.hasInfiniteTrap ? (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-amber-200/90 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300"
                >
                  <AlertTriangle className="size-4 shrink-0 text-[#D97706] dark:text-amber-400" />
                  <span>
                    One or more loans have an EMI below monthly interest and are
                    excluded from combined totals until adjusted.
                  </span>
                </div>
              ) : null}

              {/* 3 Combined KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-[#16A36A]/30 border-t-[3px] border-t-[#16A36A] bg-gradient-to-br from-[#EFFAF4] to-[#F7FCFA] p-4 shadow-[0_6px_20px_-8px_rgba(22,163,106,0.12)] dark:border-[#16A36A]/35 dark:border-t-[#22C55E] dark:from-[#0E2623] dark:to-[#111E33]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-[#128556] dark:text-[#34D399]">
                      Combined Monthly EMI
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#16A36A]/15 text-[#128556] dark:bg-[#16A36A]/20 dark:text-[#4ADE80]">
                      <Banknote className="size-4" />
                    </span>
                  </div>
                  <p className="text-lg font-extrabold tracking-tight text-[#0F172A] tabular-nums xl:text-xl dark:text-slate-100">
                    {formatINR(portfolio.combinedMonthlyEmi)} /mo
                  </p>
                  <p className="text-[11px] font-medium text-[#128556] dark:text-[#4ADE80]">
                    Across {portfolio.validItemsCount} active{" "}
                    {portfolio.validItemsCount === 1 ? "loan" : "loans"}
                  </p>
                </div>

                <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#D97706] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(217,119,6,0.10)] dark:border-[#223654] dark:border-t-amber-400 dark:bg-[#111E33]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Combined Total Interest
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#D97706]/12 text-[#D97706] dark:bg-amber-500/15 dark:text-amber-400">
                      <Percent className="size-4" />
                    </span>
                  </div>
                  <p className="text-lg font-extrabold tracking-tight text-[#D97706] tabular-nums xl:text-xl dark:text-amber-400">
                    {formatINR(portfolio.totalInterest)}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Interest cost
                    </span>
                    <span className="rounded-full bg-[#D97706]/12 px-2 py-0.5 text-[10.5px] font-bold text-[#B45309] tabular-nums dark:border dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
                      {interestOfPrincipalPct}% of principal
                    </span>
                  </div>
                </div>

                <div className="flex min-h-[116px] min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 border-t-[3px] border-t-[#1F3A5F] bg-white p-4 shadow-[0_6px_20px_-8px_rgba(31,58,95,0.10)] dark:border-[#223654] dark:border-t-[#4F83BA] dark:bg-[#111E33]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Combined Total Payable
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1F3A5F]/10 text-[#1F3A5F] dark:bg-[#16263F] dark:text-[#4F83BA]">
                      <Wallet className="size-4" />
                    </span>
                  </div>
                  <p className="text-lg font-extrabold tracking-tight text-[#0F172A] tabular-nums xl:text-xl dark:text-slate-100">
                    {formatINR(portfolio.totalPayable)}
                  </p>
                  <span className="w-fit rounded-full border border-[#16A36A]/25 bg-[#EFFAF4] px-2.5 py-0.5 text-[11px] font-semibold text-[#128556] tabular-nums dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
                    Debt-Free &middot; {portfolio.debtFreeDateLabel} &middot;{" "}
                    {portfolio.items.length} loans
                  </span>
                </div>
              </div>

              {/* 2 Combined Charts */}
              <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
                <LoanDonutChart
                  gradientId="combined"
                  principalAmount={portfolio.totalLoanAmount}
                  totalInterest={portfolio.totalInterest}
                  totalPayable={portfolio.totalPayable}
                  isEmpty={portfolio.validItemsCount === 0}
                  title="Combined Principal vs. Interest"
                  subtitle="Total borrowed principal compared with combined interest"
                  chartHeight={230}
                  className="min-h-[380px]"
                />
                <LoanBalanceChart
                  gradientId="loan-combined-grad"
                  startingPrincipal={portfolio.totalLoanAmount}
                  schedule={portfolio.yearlySchedule}
                  baselineSchedule={combinedBaselineSchedule}
                  isEmpty={portfolio.validItemsCount === 0}
                  title="Combined Payoff"
                  subtitle="Balance vs. repaid"
                  chartHeight={230}
                  className="min-h-[380px]"
                />
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Year-by-Year Amortization Schedule Table */}
      <div
        className={cn(
          "space-y-4",
          !hasMultipleLoans &&
            "mt-4 border-t-2 border-slate-200/80 pt-8 dark:border-[#223654]"
        )}
      >
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]">
          {/* Deep Navy Header Bar (#284B7B matching Loan 1 & SIP cards) */}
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
                  Year-by-Year Amortization Schedule
                </h3>
                <p className="mt-0.5 text-xs text-slate-200/85">
                  Annual principal repaid, interest cost, and remaining balance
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
                  ? "Hide Amortization Schedule"
                  : "View Amortization Schedule"}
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
              {/* Filter Pill Tabs */}
              {hasMultipleLoans ? (
                <div
                  role="tablist"
                  aria-label="Filter amortization schedule by loan"
                  className="flex items-center gap-2 overflow-x-auto border-b border-slate-200/80 bg-[#F8FAFC] px-6 py-2.5 dark:border-[#223654] dark:bg-[#0E192B]"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeFundId === "combined"}
                    onClick={() => setSelectedLoanId("combined")}
                    className={
                      activeFundId === "combined"
                        ? "shrink-0 rounded-full bg-[#16A36A] px-3.5 py-1 text-xs font-semibold text-white shadow-xs"
                        : "shrink-0 rounded-full border border-slate-200/90 bg-white px-3.5 py-1 text-xs font-semibold text-[#1F3A5F] transition-colors hover:bg-[#EEF5FC] dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200 dark:hover:bg-[#1E324F]"
                    }
                  >
                    All Loans Combined
                  </button>
                  {portfolio.items.map((item) => {
                    const isActive = activeFundId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedLoanId(item.id)}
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

              {activeRows.length === 0 ? (
                <div className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  Adjust the monthly EMI above the monthly interest floor to
                  generate the amortization schedule.
                </div>
              ) : (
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
                            <span>Principal Paid</span>
                          </span>
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                        >
                          <span className="inline-flex items-center justify-end gap-1.5">
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 rounded-full bg-[#D97706] dark:bg-amber-400"
                            />
                            <span>Interest Paid</span>
                          </span>
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#1F3A5F]/75 dark:text-slate-300"
                        >
                          <span>Total Paid</span>
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3.5 text-right text-[11px] font-bold uppercase tracking-wider text-[#128556] dark:text-[#34D399]"
                        >
                          <span className="inline-flex items-center justify-end gap-1.5">
                            <span
                              aria-hidden="true"
                              className="h-2 w-2 rounded-full bg-[#16A36A] dark:bg-[#22C55E]"
                            />
                            <span>Ending Balance</span>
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
                              {isFinalRow && row.endingBalance === 0 ? (
                                <span className="ml-2 inline-flex items-center rounded-full border border-[#16A36A]/25 bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#111E33] dark:text-[#4ADE80]">
                                  PAID OFF
                                </span>
                              ) : null}
                            </td>
                            <td className="whitespace-nowrap px-6 py-3.5 text-right">
                              <span className="text-sm font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-200">
                                {formatINR(row.principalPaid)}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-6 py-3.5 text-right">
                              <span className="inline-flex items-center rounded-full bg-[#D97706]/[0.10] px-2.5 py-0.5 text-sm font-semibold text-[#B45309] tabular-nums dark:bg-amber-500/15 dark:text-amber-300">
                                {formatINR(row.interestPaid)}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-6 py-3.5 text-right">
                              <span className="text-sm font-semibold text-slate-700 tabular-nums dark:text-slate-300">
                                {formatINR(row.totalPaid)}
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
                                {formatINR(row.endingBalance)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          <span>
            EMI projections use standard monthly reducing-balance compounding.
            Actual loan schedules may vary by lender disbursement dates, fee
            structures, and benchmark rate resets.
          </span>
        </p>
      </div>
    </div>
  );
}
