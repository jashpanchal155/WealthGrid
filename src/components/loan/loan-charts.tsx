"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
  type PieSectorDataItem,
} from "recharts";
import { cn } from "cn";
import type { LoanYearPoint } from "@/lib/finance/loan";
import { formatCompactINR, formatINR, formatPercent } from "@/lib/format";
import { useChartTheme, type ChartThemeTokens } from "@/lib/theme/useChartTheme";

interface LoanDonutSliceData {
  name: string;
  value: number;
  share: number;
  color: string;
  fillUrl: string;
}

interface LoanDonutTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{
    name?: string;
    value?: number;
    payload?: LoanDonutSliceData;
  }>;
}

interface LoanTrajectoryPoint {
  yearLabel: string;
  tooltipTitle: string;
  remainingBalance: number;
  principalRepaid: number;
  yearlyPrincipalPaid: number;
  yearlyInterestPaid: number;
  baselineBalance?: number;
  isPayoffPoint: boolean;
}

interface LoanTrajectoryTooltipProps {
  active?: boolean;
  viewMode: "curve" | "yearly";
  hasPrepayment: boolean;
  chartTheme: ChartThemeTokens;
  payload?: ReadonlyArray<{
    payload?: LoanTrajectoryPoint;
  }>;
}

interface CustomPayoffDotProps {
  cx?: number;
  cy?: number;
  payload?: LoanTrajectoryPoint;
  chartTheme: ChartThemeTokens;
}

function renderActiveDonutShape(props: PieSectorDataItem) {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius = 0,
    startAngle,
    endAngle,
    fill,
    cornerRadius,
  } = props;

  return (
    <Sector
      cx={cx}
      cy={cy}
      innerRadius={innerRadius}
      outerRadius={outerRadius + 4}
      startAngle={startAngle}
      endAngle={endAngle}
      cornerRadius={cornerRadius}
      fill={fill}
      style={{
        filter: "drop-shadow(0 4px 10px rgba(15, 23, 42, 0.18))",
        transition: "all 180ms ease-out",
      }}
    />
  );
}

function LoanDonutTooltip({ active, payload }: LoanDonutTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="min-w-44 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-[#284366] dark:bg-[#0F1D31]">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 font-semibold text-[#1F3A5F] dark:text-slate-100">
          <span
            className="size-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          {item.name}
        </span>
        <span
          className="font-bold tabular-nums"
          style={{ color: item.color }}
        >
          {formatPercent(item.share, 1)}
        </span>
      </div>
      <p className="mt-1.5 text-sm font-extrabold text-[#0F172A] tabular-nums dark:text-slate-100">
        {formatINR(item.value)}
      </p>
    </div>
  );
}

function LoanTrajectoryTooltip({
  active,
  viewMode,
  hasPrepayment,
  chartTheme,
  payload,
}: LoanTrajectoryTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  return (
    <div className="min-w-56 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-[#284366] dark:bg-[#0F1D31]">
      <p className="mb-2 border-b border-slate-100 pb-1.5 font-extrabold text-[#1F3A5F] dark:border-[#223654] dark:text-slate-100">
        {datum.tooltipTitle}
      </p>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: chartTheme.principalColor }}
            />
            <span>Remaining Balance</span>
          </span>
          <span className="font-bold text-[#1F3A5F] tabular-nums dark:text-slate-100">
            {formatINR(datum.remainingBalance)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: chartTheme.gainColor }}
            />
            <span>
              {viewMode === "curve" ? "Principal Repaid" : "Principal Paid"}
            </span>
          </span>
          <span className="font-semibold text-[#128556] tabular-nums dark:text-[#34D399]">
            {formatINR(
              viewMode === "curve"
                ? datum.principalRepaid
                : datum.yearlyPrincipalPaid
            )}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: chartTheme.interestAmber }}
            />
            <span>Interest Paid</span>
          </span>
          <span className="font-semibold text-[#B45309] tabular-nums dark:text-amber-300">
            {formatINR(datum.yearlyInterestPaid)}
          </span>
        </div>

        {viewMode === "curve" &&
        hasPrepayment &&
        typeof datum.baselineBalance === "number" ? (
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 dark:border-[#223654]">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: chartTheme.baselineDashed }}
              />
              <span>Without Prepayment</span>
            </span>
            <span className="font-semibold text-slate-500 tabular-nums dark:text-slate-300">
              {formatINR(datum.baselineBalance)}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function PayoffEndpointDot({
  cx,
  cy,
  payload,
  chartTheme,
}: CustomPayoffDotProps) {
  if (
    !payload?.isPayoffPoint ||
    typeof cx !== "number" ||
    typeof cy !== "number"
  ) {
    return null;
  }

  return (
    <circle
      cx={cx}
      cy={cy}
      r={4.5}
      fill={chartTheme.gainColor}
      stroke={chartTheme.dotStroke}
      strokeWidth={2}
      style={{
        filter: "drop-shadow(0 0 6px rgba(22, 163, 106, 0.55))",
      }}
    />
  );
}

export interface LoanDonutChartProps {
  gradientId?: string;
  principalAmount: number;
  totalInterest: number;
  totalPayable: number;
  isEmpty?: boolean;
  title?: string;
  subtitle?: string;
  chartHeight?: number;
  className?: string;
}

export function LoanDonutChart({
  gradientId = "default",
  principalAmount,
  totalInterest,
  totalPayable,
  isEmpty = false,
  title = "Principal vs. Interest",
  subtitle = "Borrowed amount vs. interest cost",
  chartHeight = 190,
  className,
}: LoanDonutChartProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const chartTheme = useChartTheme();

  const safeId = gradientId.replace(/[^a-zA-Z0-9_-]/g, "") || "default";
  const principalGradId = `loan-donut-prin-${safeId}`;
  const interestGradId = `loan-donut-int-${safeId}`;

  const safeTotal = Math.max(1, totalPayable);
  const principalShare = isEmpty ? 100 : (principalAmount / safeTotal) * 100;
  const interestShare = isEmpty ? 0 : (totalInterest / safeTotal) * 100;
  const interestRounded =
    !isEmpty && totalPayable > 0
      ? Math.round((totalInterest / totalPayable) * 100)
      : 0;
  const principalRounded =
    !isEmpty && totalPayable > 0 ? 100 - interestRounded : 100;

  const donutData: LoanDonutSliceData[] = isEmpty
    ? [
        {
          name: "Principal",
          value: Math.max(1, principalAmount),
          share: 100,
          color: chartTheme.isDark ? "#475569" : "#CBD5E1",
          fillUrl: chartTheme.isDark ? "#284366" : "#E2E8F0",
        },
      ]
    : [
        {
          name: "Principal",
          value: principalAmount,
          share: principalShare,
          color: chartTheme.principalColor,
          fillUrl: `url(#${principalGradId})`,
        },
        {
          name: "Total Interest",
          value: totalInterest,
          share: interestShare,
          color: chartTheme.interestAmber,
          fillUrl: `url(#${interestGradId})`,
        },
      ];

  const isHoveringPrincipal = !isEmpty && activeIndex === 0;
  const centerPercent = isEmpty
    ? "—"
    : isHoveringPrincipal
      ? `${principalRounded}%`
      : `${interestRounded}%`;
  const centerLabel = isHoveringPrincipal ? "PRINCIPAL" : "INTEREST";
  const centerAmount = isEmpty
    ? "—"
    : isHoveringPrincipal
      ? formatCompactINR(principalAmount)
      : formatCompactINR(totalInterest);

  return (
    <div
      className={cn(
        "flex h-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]",
        className
      )}
    >
      <div>
        <h3 className="text-sm font-bold text-[#1F3A5F] dark:text-slate-100">
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      </div>

      <div
        className="relative my-2 w-full min-w-0"
        style={{ height: `${chartHeight}px` }}
      >
        <ResponsiveContainer width="100%" height={chartHeight}>
          <PieChart>
            <defs>
              <linearGradient id={principalGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartTheme.principalColor} />
                <stop offset="100%" stopColor={chartTheme.principalGradientEnd} />
              </linearGradient>
              <linearGradient id={interestGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartTheme.interestAmber} />
                <stop
                  offset="100%"
                  stopColor={chartTheme.interestAmberGradientEnd}
                />
              </linearGradient>
            </defs>

            {/* Faint inner track ring for subtle depth */}
            <Pie
              data={[{ value: 1 }]}
              dataKey="value"
              cx="50%"
              cy="50%"
              innerRadius="64%"
              outerRadius="86%"
              fill={chartTheme.donutTrack}
              strokeWidth={0}
              isAnimationActive={false}
              tooltipType="none"
              style={{ pointerEvents: "none" }}
            />

            <Pie
              data={donutData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="64%"
              outerRadius="86%"
              paddingAngle={isEmpty ? 0 : 4}
              cornerRadius={isEmpty ? 0 : 6}
              strokeWidth={0}
              activeShape={isEmpty ? undefined : renderActiveDonutShape}
              onMouseEnter={(_data, idx) => {
                if (!isEmpty) setActiveIndex(idx);
              }}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {donutData.map((entry) => (
                <Cell key={entry.name} fill={entry.fillUrl} />
              ))}
            </Pie>

            {!isEmpty ? (
              <Tooltip
                content={<LoanDonutTooltip />}
                wrapperStyle={{ zIndex: 20 }}
              />
            ) : null}
          </PieChart>
        </ResponsiveContainer>

        {/* Interactive Center Readout */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
        >
          <span
            className={cn(
              "text-2xl font-extrabold leading-none tracking-tight tabular-nums transition-colors duration-150",
              isHoveringPrincipal
                ? "text-[#1F3A5F] dark:text-[#4F83BA]"
                : "text-[#D97706] dark:text-amber-400"
            )}
          >
            {centerPercent}
          </span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {centerLabel}
          </span>
          <span className="mt-0.5 text-[11px] font-semibold text-slate-500 tabular-nums dark:text-slate-300">
            {centerAmount}
          </span>
        </div>
      </div>

      {/* Upgraded Bottom Legend Chips (2-line stacked to avoid crore truncation) */}
      <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
        <div className="flex flex-col justify-between gap-0.5 rounded-xl bg-[#1F3A5F]/[0.06] px-3 py-2 text-[11px] tabular-nums dark:border dark:border-[#263D5E] dark:bg-[#16263F]">
          <span className="flex items-center gap-1.5 font-semibold text-[#1F3A5F] dark:text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
            <span>Principal {isEmpty ? "—" : `${principalRounded}%`}</span>
          </span>
          <span className="pl-3.5 text-xs font-extrabold text-[#1F3A5F] dark:text-slate-100">
            {isEmpty ? "—" : formatCompactINR(principalAmount)}
          </span>
        </div>

        <div className="flex flex-col justify-between gap-0.5 rounded-xl bg-[#D97706]/[0.10] px-3 py-2 text-[11px] tabular-nums dark:border dark:border-amber-500/35 dark:bg-amber-500/15">
          <span className="flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-amber-300">
            <span className="size-2 shrink-0 rounded-full bg-[#D97706] dark:bg-amber-400" />
            <span>Interest {isEmpty ? "—" : `${interestRounded}%`}</span>
          </span>
          <span className="pl-3.5 text-xs font-extrabold text-[#B45309] dark:text-amber-300">
            {isEmpty ? "—" : formatCompactINR(totalInterest)}
          </span>
        </div>
      </div>
    </div>
  );
}

export interface LoanBalanceChartProps {
  gradientId: string;
  startingPrincipal: number;
  schedule: LoanYearPoint[];
  baselineSchedule?: LoanYearPoint[];
  isEmpty?: boolean;
  title?: string;
  subtitle?: string;
  chartHeight?: number;
  className?: string;
}

export function LoanBalanceChart({
  gradientId,
  startingPrincipal,
  schedule,
  baselineSchedule,
  isEmpty = false,
  title = "Loan Payoff",
  subtitle,
  chartHeight = 190,
  className,
}: LoanBalanceChartProps) {
  const [viewMode, setViewMode] = React.useState<"curve" | "yearly">("curve");
  const chartTheme = useChartTheme();

  const safeGradId = gradientId.replace(/[^a-zA-Z0-9_-]/g, "") || "loan-grad";
  const balanceGradId = `${safeGradId}-bal`;
  const repaidGradId = `${safeGradId}-repaid`;

  const hasPrepayment =
    !isEmpty &&
    Boolean(baselineSchedule && baselineSchedule.length > 0) &&
    schedule.length > 0;

  const curveData = React.useMemo<LoanTrajectoryPoint[]>(() => {
    if (isEmpty || schedule.length === 0) return [];

    const maxYears = Math.max(
      schedule.length,
      hasPrepayment && baselineSchedule ? baselineSchedule.length : 0
    );

    const points: LoanTrajectoryPoint[] = [
      {
        yearLabel: "Start",
        tooltipTitle: "Loan Start",
        remainingBalance: Math.round(startingPrincipal),
        principalRepaid: 0,
        yearlyPrincipalPaid: 0,
        yearlyInterestPaid: 0,
        baselineBalance: hasPrepayment
          ? Math.round(startingPrincipal)
          : undefined,
        isPayoffPoint: false,
      },
    ];

    for (let yr = 1; yr <= maxYears; yr += 1) {
      const actualRow = schedule[yr - 1];
      const baseRow = baselineSchedule?.[yr - 1];

      const remainingBalance = actualRow ? actualRow.endingBalance : 0;
      const principalRepaid = actualRow
        ? Math.max(0, Math.round(startingPrincipal - actualRow.endingBalance))
        : Math.round(startingPrincipal);

      points.push({
        yearLabel: `Yr ${yr}`,
        tooltipTitle: `Year ${yr}`,
        remainingBalance,
        principalRepaid,
        yearlyPrincipalPaid: actualRow ? actualRow.principalPaid : 0,
        yearlyInterestPaid: actualRow ? actualRow.interestPaid : 0,
        baselineBalance:
          hasPrepayment && baseRow
            ? baseRow.endingBalance
            : hasPrepayment
              ? 0
              : undefined,
        isPayoffPoint: yr === schedule.length,
      });
    }

    return points;
  }, [baselineSchedule, hasPrepayment, isEmpty, schedule, startingPrincipal]);

  const yearlyData = React.useMemo<LoanTrajectoryPoint[]>(() => {
    if (isEmpty || schedule.length === 0) return [];

    return schedule.map((row) => ({
      yearLabel: `Yr ${row.year}`,
      tooltipTitle: `Year ${row.year}`,
      remainingBalance: row.endingBalance,
      principalRepaid: Math.max(
        0,
        Math.round(startingPrincipal - row.endingBalance)
      ),
      yearlyPrincipalPaid: row.principalPaid,
      yearlyInterestPaid: row.interestPaid,
      isPayoffPoint: row.year === schedule.length,
    }));
  }, [isEmpty, schedule, startingPrincipal]);

  const resolvedSubtitle = subtitle ?? "Balance vs. repaid";

  return (
    <div
      className={cn(
        "flex h-full min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_6px_24px_-10px_rgba(31,58,95,0.1)] dark:border-[#223654] dark:bg-[#111E33]",
        className
      )}
    >
      {/* Compact Header with Curve | Yearly Switcher */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-[#1F3A5F] dark:text-slate-100">
            {title}
          </h3>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
            {resolvedSubtitle}
          </p>
        </div>

        <div
          role="group"
          aria-label="Chart view switcher"
          className="inline-flex shrink-0 rounded-full border border-slate-200/90 bg-[#F8FAFC] p-0.5 text-[11px] font-semibold dark:border-[#263D5E] dark:bg-[#16263F]"
        >
          <button
            type="button"
            aria-pressed={viewMode === "curve"}
            onClick={() => setViewMode("curve")}
            className={cn(
              "rounded-full px-2.5 py-0.5 transition-all",
              viewMode === "curve"
                ? "bg-[#1F3A5F] text-white shadow-2xs dark:bg-[#4F83BA]"
                : "text-slate-500 hover:text-[#1F3A5F] dark:text-slate-400 dark:hover:text-slate-100"
            )}
          >
            Curve
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "yearly"}
            onClick={() => setViewMode("yearly")}
            className={cn(
              "rounded-full px-2.5 py-0.5 transition-all",
              viewMode === "yearly"
                ? "bg-[#1F3A5F] text-white shadow-2xs dark:bg-[#4F83BA]"
                : "text-slate-500 hover:text-[#1F3A5F] dark:text-slate-400 dark:hover:text-slate-100"
            )}
          >
            Yearly
          </button>
        </div>
      </div>

      {/* Main Chart Body */}
      <div
        className="my-2 w-full min-w-0"
        style={{ height: `${chartHeight}px` }}
      >
        {isEmpty || curveData.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-amber-200 bg-amber-50/50 px-4 text-center text-xs font-medium text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
            Monthly EMI must exceed monthly interest to amortize principal.
          </div>
        ) : viewMode === "curve" ? (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <AreaChart
              data={curveData}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id={balanceGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={chartTheme.principalColor}
                    stopOpacity={0.22}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartTheme.principalColor}
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id={repaidGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor={chartTheme.gainColor}
                    stopOpacity={0.24}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartTheme.gainColor}
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={chartTheme.gridStroke}
              />
              <XAxis
                dataKey="yearLabel"
                tick={{ fill: chartTheme.axisTick, fontSize: 10 }}
                axisLine={{ stroke: chartTheme.axisLine }}
                tickLine={false}
                minTickGap={20}
              />
              <YAxis
                tickFormatter={formatCompactINR}
                tick={{ fill: chartTheme.axisTick, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip
                content={
                  <LoanTrajectoryTooltip
                    viewMode="curve"
                    hasPrepayment={hasPrepayment}
                    chartTheme={chartTheme}
                  />
                }
                wrapperStyle={{ zIndex: 20 }}
              />

              {hasPrepayment ? (
                <Line
                  type="monotone"
                  dataKey="baselineBalance"
                  name="Without Prepayment"
                  stroke={chartTheme.baselineDashed}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3.5, fill: chartTheme.baselineDashed }}
                />
              ) : null}

              <Area
                type="monotone"
                dataKey="principalRepaid"
                name="Principal Repaid"
                stroke={chartTheme.gainColor}
                strokeWidth={2.5}
                fill={`url(#${repaidGradId})`}
                dot={false}
                activeDot={{
                  r: 4,
                  fill: chartTheme.gainColor,
                  stroke: chartTheme.dotStroke,
                  strokeWidth: 1.5,
                }}
              />

              <Area
                type="monotone"
                dataKey="remainingBalance"
                name="Remaining Balance"
                stroke={chartTheme.principalColor}
                strokeWidth={2.5}
                fill={`url(#${balanceGradId})`}
                dot={(dotProps) => (
                  <PayoffEndpointDot
                    key={`loan-dot-${dotProps.index ?? "x"}`}
                    cx={dotProps.cx}
                    cy={dotProps.cy}
                    payload={dotProps.payload as LoanTrajectoryPoint | undefined}
                    chartTheme={chartTheme}
                  />
                )}
                activeDot={{
                  r: 4.5,
                  fill: chartTheme.principalColor,
                  stroke: chartTheme.dotStroke,
                  strokeWidth: 1.5,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart
              data={yearlyData}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={chartTheme.gridStroke}
              />
              <XAxis
                dataKey="yearLabel"
                tick={{ fill: chartTheme.axisTick, fontSize: 10 }}
                axisLine={{ stroke: chartTheme.axisLine }}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                tickFormatter={formatCompactINR}
                tick={{ fill: chartTheme.axisTick, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={52}
              />
              <Tooltip
                content={
                  <LoanTrajectoryTooltip
                    viewMode="yearly"
                    hasPrepayment={false}
                    chartTheme={chartTheme}
                  />
                }
                wrapperStyle={{ zIndex: 20 }}
              />
              <Bar
                dataKey="yearlyPrincipalPaid"
                name="Principal Paid"
                stackId="cashflow"
                fill={chartTheme.gainColor}
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="yearlyInterestPaid"
                name="Interest Paid"
                stackId="cashflow"
                fill={chartTheme.interestAmber}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom Legend Pills Matched to Active View */}
      {viewMode === "curve" ? (
        <div className="flex flex-nowrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1F3A5F]/[0.06] px-2.5 py-1 text-[11px] font-semibold text-[#1F3A5F] dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
            <span>Remaining</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#16A36A]/[0.09] px-2.5 py-1 text-[11px] font-semibold text-[#128556] dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            <span className="size-2 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
            <span>Repaid</span>
          </span>
          {hasPrepayment ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500 dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-300">
              <span className="inline-block w-3 border-t-2 border-dashed border-[#94A3B8] dark:border-slate-500" />
              <span>Original</span>
            </span>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-nowrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#16A36A]/[0.09] px-2.5 py-1 text-[11px] font-semibold text-[#128556] dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            <span className="size-2 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
            <span>Principal</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#D97706]/[0.10] px-2.5 py-1 text-[11px] font-semibold text-[#B45309] dark:border dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300">
            <span className="size-2 shrink-0 rounded-full bg-[#D97706] dark:bg-amber-400" />
            <span>Interest</span>
          </span>
        </div>
      )}
    </div>
  );
}
