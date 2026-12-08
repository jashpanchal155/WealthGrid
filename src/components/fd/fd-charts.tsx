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
import type { FDYearPoint } from "@/lib/finance/fd";
import { formatCompactINR, formatINR, formatPercent } from "@/lib/format";
import { useChartTheme, type ChartThemeTokens } from "@/lib/theme/useChartTheme";

interface FdDonutSliceData {
  name: string;
  value: number;
  share: number;
  color: string;
  fillUrl: string;
}

interface DonutTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{
    name?: string;
    value?: number;
    payload?: FdDonutSliceData;
  }>;
}

interface FdChartPoint {
  yearLabel: string;
  tooltipTitle: string;
  deposit: number;
  interestThisYear: number;
  cumulativeInterest: number;
  totalValue: number;
  baselineTotalValue?: number;
  isFinalYear: boolean;
}

interface FdGrowthTooltipProps {
  active?: boolean;
  viewMode: "curve" | "yearly";
  hasSeniorBaseline: boolean;
  chartTheme: ChartThemeTokens;
  payload?: ReadonlyArray<{
    payload?: FdChartPoint;
  }>;
}

interface MaturityEndpointDotProps {
  cx?: number;
  cy?: number;
  payload?: FdChartPoint;
  chartTheme: ChartThemeTokens;
}

function formatYearTick(year: number): string {
  return Number.isInteger(year) ? `${year}` : year.toFixed(1);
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

function DonutTooltip({ active, payload }: DonutTooltipProps) {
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

function FdGrowthTooltip({
  active,
  viewMode,
  hasSeniorBaseline,
  chartTheme,
  payload,
}: FdGrowthTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  return (
    <div className="min-w-52 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs shadow-lg dark:border-[#284366] dark:bg-[#0F1D31]">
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
            <span>Deposit</span>
          </span>
          <span className="font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-100">
            {formatINR(datum.deposit)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="size-2 rounded-full bg-[#38BDF8]" />
            <span>Interest (Yr)</span>
          </span>
          <span className="font-semibold text-slate-700 tabular-nums dark:text-slate-200">
            +{formatINR(datum.interestThisYear)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: chartTheme.gainColor }}
            />
            <span>Total Interest</span>
          </span>
          <span className="font-semibold text-[#128556] tabular-nums dark:text-[#34D399]">
            +{formatINR(datum.cumulativeInterest)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 dark:border-[#223654]">
          <span className="font-bold text-[#0F172A] dark:text-slate-100">
            Maturity Value
          </span>
          <span className="font-extrabold text-[#0F172A] tabular-nums dark:text-slate-100">
            {formatINR(datum.totalValue)}
          </span>
        </div>

        {viewMode === "curve" &&
        hasSeniorBaseline &&
        typeof datum.baselineTotalValue === "number" ? (
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 dark:border-[#223654]">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: chartTheme.baselineDashed }}
              />
              <span>Regular Rate</span>
            </span>
            <span className="font-semibold text-slate-500 tabular-nums dark:text-slate-300">
              {formatINR(datum.baselineTotalValue)}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MaturityEndpointDot({
  cx,
  cy,
  payload,
  chartTheme,
}: MaturityEndpointDotProps) {
  if (
    !payload?.isFinalYear ||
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

export interface FdDonutChartProps {
  gradientId?: string;
  totalPrincipal: number;
  totalInterest: number;
  totalMaturityValue: number;
  title?: string;
  subtitle?: string;
  chartHeight?: number;
  className?: string;
}

export function FdDonutChart({
  gradientId = "default",
  totalPrincipal,
  totalInterest,
  totalMaturityValue,
  title = "Principal vs. Interest",
  subtitle = "Deposit vs. interest earned",
  chartHeight = 190,
  className,
}: FdDonutChartProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const chartTheme = useChartTheme();

  const safeId = gradientId.replace(/[^a-zA-Z0-9_-]/g, "") || "default";
  const depositGradId = `fd-donut-dep-${safeId}`;
  const interestGradId = `fd-donut-int-${safeId}`;

  const total = Math.max(1, totalMaturityValue);
  const depositShare = (totalPrincipal / total) * 100;
  const interestShare = (totalInterest / total) * 100;
  const interestRounded =
    totalMaturityValue > 0
      ? Math.round((totalInterest / totalMaturityValue) * 100)
      : 0;
  const depositRounded =
    totalMaturityValue > 0 ? 100 - interestRounded : 0;

  const donutData: FdDonutSliceData[] = [
    {
      name: "Total Deposit",
      value: totalPrincipal,
      share: depositShare,
      color: chartTheme.principalColor,
      fillUrl: `url(#${depositGradId})`,
    },
    {
      name: "Total Interest",
      value: totalInterest,
      share: interestShare,
      color: chartTheme.gainColor,
      fillUrl: `url(#${interestGradId})`,
    },
  ];

  const isHoveringDeposit = activeIndex === 0;
  const isHoveringInterest = activeIndex === 1;

  const centerPercent = isHoveringDeposit
    ? `${depositRounded}%`
    : `${interestRounded}%`;
  const centerLabel = isHoveringDeposit
    ? "DEPOSIT"
    : isHoveringInterest
      ? "INTEREST"
      : "INTEREST GAIN";
  const centerAmount = isHoveringDeposit
    ? formatCompactINR(totalPrincipal)
    : `+${formatCompactINR(totalInterest)}`;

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
              <linearGradient id={depositGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartTheme.principalColor} />
                <stop offset="100%" stopColor={chartTheme.principalGradientEnd} />
              </linearGradient>
              <linearGradient id={interestGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartTheme.gainColor} />
                <stop offset="100%" stopColor={chartTheme.gainGradientEnd} />
              </linearGradient>
            </defs>

            {/* Faint inner track ring */}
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
              paddingAngle={4}
              cornerRadius={6}
              strokeWidth={0}
              activeShape={renderActiveDonutShape}
              onMouseEnter={(_data, idx) => setActiveIndex(idx)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {donutData.map((entry) => (
                <Cell key={entry.name} fill={entry.fillUrl} />
              ))}
            </Pie>

            <Tooltip
              content={<DonutTooltip />}
              wrapperStyle={{ zIndex: 20 }}
            />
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
              isHoveringDeposit
                ? "text-[#1F3A5F] dark:text-[#4F83BA]"
                : "text-[#16A36A] dark:text-[#22C55E]"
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

      {/* Bottom 2-Line Stat Chips */}
      <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
        <div className="flex flex-col items-start gap-0.5 rounded-xl bg-[#1F3A5F]/[0.06] px-2.5 py-2 text-[11px] tabular-nums dark:border dark:border-[#263D5E] dark:bg-[#16263F]">
          <span className="flex items-center gap-1.5 font-semibold text-[#1F3A5F] dark:text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
            <span>Deposit {depositRounded}%</span>
          </span>
          <span className="font-bold text-[#1F3A5F] dark:text-slate-100">
            {formatCompactINR(totalPrincipal)}
          </span>
        </div>

        <div className="flex flex-col items-start gap-0.5 rounded-xl bg-[#16A36A]/[0.09] px-2.5 py-2 text-[11px] tabular-nums dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15">
          <span className="flex items-center gap-1.5 font-semibold text-[#128556] dark:text-[#4ADE80]">
            <span className="size-2 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
            <span>Interest {interestRounded}%</span>
          </span>
          <span className="font-bold text-[#128556] dark:text-[#34D399]">
            +{formatCompactINR(totalInterest)}
          </span>
        </div>
      </div>
    </div>
  );
}

export interface FdGrowthChartProps {
  chartId: string;
  schedule: FDYearPoint[];
  baselineYearlyValues?: number[];
  maxTenureYears?: number;
  title?: string;
  subtitle?: string;
  chartHeight?: number;
  className?: string;
}

export function FdGrowthChart({
  chartId,
  schedule,
  baselineYearlyValues,
  title = "FD Growth",
  subtitle = "Value vs. deposit",
  chartHeight = 190,
  className,
}: FdGrowthChartProps) {
  const [viewMode, setViewMode] = React.useState<"curve" | "yearly">("curve");
  const chartTheme = useChartTheme();

  const safeId = chartId.replace(/[^a-zA-Z0-9_-]/g, "") || "default";
  const valueGradientId = `fd-val-${safeId}`;
  const depositGradientId = `fd-dep-${safeId}`;

  const hasSeniorBaseline = Boolean(
    baselineYearlyValues && baselineYearlyValues.length === schedule.length
  );

  const chartData = React.useMemo<FdChartPoint[]>(() => {
    return schedule.map((point, idx) => {
      const yrLabel = formatYearTick(point.year);
      return {
        yearLabel: `Yr ${yrLabel}`,
        tooltipTitle: `Year ${yrLabel}`,
        deposit: point.deposit,
        interestThisYear: point.interestThisYear,
        cumulativeInterest: point.cumulativeInterest,
        totalValue: point.totalValue,
        baselineTotalValue: hasSeniorBaseline
          ? baselineYearlyValues?.[idx]
          : undefined,
        isFinalYear: idx === schedule.length - 1,
      };
    });
  }, [baselineYearlyValues, schedule, hasSeniorBaseline]);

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
            {subtitle}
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
        {viewMode === "curve" ? (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id={valueGradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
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
                <linearGradient
                  id={depositGradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={chartTheme.principalColor}
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="100%"
                    stopColor={chartTheme.principalColor}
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
                minTickGap={18}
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
                  <FdGrowthTooltip
                    viewMode="curve"
                    hasSeniorBaseline={hasSeniorBaseline}
                    chartTheme={chartTheme}
                  />
                }
                wrapperStyle={{ zIndex: 20 }}
              />

              {hasSeniorBaseline ? (
                <Line
                  type="monotone"
                  dataKey="baselineTotalValue"
                  name="Regular Rate"
                  stroke={chartTheme.baselineDashed}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 3.5, fill: chartTheme.baselineDashed }}
                />
              ) : null}

              <Area
                type="monotone"
                dataKey="totalValue"
                name="Total Value"
                stroke={chartTheme.gainColor}
                strokeWidth={2.5}
                fill={`url(#${valueGradientId})`}
                dot={(dotProps) => (
                  <MaturityEndpointDot
                    key={`fd-dot-${dotProps.index ?? "x"}`}
                    cx={dotProps.cx}
                    cy={dotProps.cy}
                    payload={dotProps.payload as FdChartPoint | undefined}
                    chartTheme={chartTheme}
                  />
                )}
                activeDot={{
                  r: 4.5,
                  fill: chartTheme.gainColor,
                  stroke: chartTheme.dotStroke,
                  strokeWidth: 1.5,
                }}
              />
              <Area
                type="monotone"
                dataKey="deposit"
                name="Deposit"
                stroke={chartTheme.principalColor}
                strokeWidth={2.5}
                fill={`url(#${depositGradientId})`}
                dot={false}
                activeDot={{
                  r: 4,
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
              data={chartData}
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
                  <FdGrowthTooltip
                    viewMode="yearly"
                    hasSeniorBaseline={false}
                    chartTheme={chartTheme}
                  />
                }
                wrapperStyle={{ zIndex: 20 }}
              />
              <Bar
                dataKey="deposit"
                name="Deposit"
                stackId="fdCorpus"
                fill={chartTheme.principalColor}
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="cumulativeInterest"
                name="Interest"
                stackId="fdCorpus"
                fill={chartTheme.gainColor}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom Legend Pills Matched to Active View */}
      {viewMode === "curve" ? (
        <div className="flex flex-nowrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1F3A5F]/[0.06] px-2.5 py-1 text-[11px] font-semibold text-[#1F3A5F] dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
            <span>Deposit</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#16A36A]/[0.09] px-2.5 py-1 text-[11px] font-semibold text-[#128556] dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            <span className="size-2 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
            <span>Total Value</span>
          </span>
          {hasSeniorBaseline ? (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-slate-100 px-2 py-1 text-[10.5px] font-semibold text-slate-500 dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-300">
              <span className="inline-block w-3 border-t-2 border-dashed border-[#94A3B8] dark:border-slate-500" />
              <span>Regular Rate</span>
            </span>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-nowrap items-center justify-between gap-1.5 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#1F3A5F]/[0.06] px-2.5 py-1 text-[11px] font-semibold text-[#1F3A5F] dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
            <span>Deposit</span>
          </span>
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#16A36A]/[0.09] px-2.5 py-1 text-[11px] font-semibold text-[#128556] dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            <span className="size-2 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
            <span>Interest</span>
          </span>
        </div>
      )}
    </div>
  );
}
