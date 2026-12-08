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
import type { SipYearPoint } from "@/lib/finance/sip";
import { formatCompactINR, formatINR, formatPercent } from "@/lib/format";
import { useChartTheme, type ChartThemeTokens } from "@/lib/theme/useChartTheme";

interface SipDonutSliceData {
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
    payload?: SipDonutSliceData;
  }>;
}

interface SipChartPoint {
  yearLabel: string;
  tooltipTitle: string;
  invested: number;
  returns: number;
  totalValue: number;
  baselineTotalValue?: number;
  isFinalYear: boolean;
}

interface SipGrowthTooltipProps {
  active?: boolean;
  viewMode: "curve" | "yearly";
  hasStepUp: boolean;
  chartTheme: ChartThemeTokens;
  payload?: ReadonlyArray<{
    payload?: SipChartPoint;
  }>;
}

interface MaturityEndpointDotProps {
  cx?: number;
  cy?: number;
  payload?: SipChartPoint;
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

function SipGrowthTooltip({
  active,
  viewMode,
  hasStepUp,
  chartTheme,
  payload,
}: SipGrowthTooltipProps) {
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
            <span>Total Invested</span>
          </span>
          <span className="font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-100">
            {formatINR(datum.invested)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: chartTheme.gainColor }}
            />
            <span>Est. Returns</span>
          </span>
          <span className="font-semibold text-[#128556] tabular-nums dark:text-[#34D399]">
            +{formatINR(datum.returns)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 dark:border-[#223654]">
          <span className="font-bold text-[#0F172A] dark:text-slate-100">
            Total Value
          </span>
          <span className="font-extrabold text-[#0F172A] tabular-nums dark:text-slate-100">
            {formatINR(datum.totalValue)}
          </span>
        </div>

        {viewMode === "curve" &&
        hasStepUp &&
        typeof datum.baselineTotalValue === "number" ? (
          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-1.5 dark:border-[#223654]">
            <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: chartTheme.baselineDashed }}
              />
              <span>Without Step-Up</span>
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

export interface SipDonutChartProps {
  gradientId?: string;
  totalInvested: number;
  estimatedReturns: number;
  totalMaturityValue: number;
  title?: string;
  subtitle?: string;
  chartHeight?: number;
  className?: string;
}

export function SipDonutChart({
  gradientId = "default",
  totalInvested,
  estimatedReturns,
  totalMaturityValue,
  title = "Invested vs. Returns",
  subtitle = "Principal vs. wealth gained",
  chartHeight = 190,
  className,
}: SipDonutChartProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const chartTheme = useChartTheme();

  const safeId = gradientId.replace(/[^a-zA-Z0-9_-]/g, "") || "default";
  const investedGradId = `sip-donut-inv-${safeId}`;
  const returnsGradId = `sip-donut-ret-${safeId}`;

  const total = Math.max(1, totalMaturityValue);
  const investedShare = (totalInvested / total) * 100;
  const returnsShare = (estimatedReturns / total) * 100;
  const returnsRounded =
    totalMaturityValue > 0
      ? Math.round((estimatedReturns / totalMaturityValue) * 100)
      : 0;
  const investedRounded =
    totalMaturityValue > 0 ? 100 - returnsRounded : 0;

  const donutData: SipDonutSliceData[] = [
    {
      name: "Total Invested",
      value: totalInvested,
      share: investedShare,
      color: chartTheme.principalColor,
      fillUrl: `url(#${investedGradId})`,
    },
    {
      name: "Estimated Returns",
      value: estimatedReturns,
      share: returnsShare,
      color: chartTheme.gainColor,
      fillUrl: `url(#${returnsGradId})`,
    },
  ];

  const isHoveringInvested = activeIndex === 0;
  const isHoveringReturns = activeIndex === 1;

  const centerPercent = isHoveringInvested
    ? `${investedRounded}%`
    : `${returnsRounded}%`;
  const centerLabel = isHoveringInvested
    ? "INVESTED"
    : isHoveringReturns
      ? "RETURNS"
      : "WEALTH GAIN";
  const centerAmount = isHoveringInvested
    ? formatCompactINR(totalInvested)
    : `+${formatCompactINR(estimatedReturns)}`;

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
              <linearGradient id={investedGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartTheme.principalColor} />
                <stop offset="100%" stopColor={chartTheme.principalGradientEnd} />
              </linearGradient>
              <linearGradient id={returnsGradId} x1="0" y1="0" x2="0" y2="1">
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
              isHoveringInvested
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

      {/* Upgraded Bottom Legend Chips */}
      <div className="grid grid-cols-2 gap-2 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
        <div className="flex items-center justify-between gap-1 rounded-xl bg-[#1F3A5F]/[0.06] px-2.5 py-1.5 text-[11px] tabular-nums dark:border dark:border-[#263D5E] dark:bg-[#16263F]">
          <span className="flex min-w-0 items-center gap-1.5 font-semibold text-[#1F3A5F] dark:text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
            <span className="truncate">Invested {investedRounded}%</span>
          </span>
          <span className="shrink-0 font-bold text-[#1F3A5F] dark:text-slate-100">
            {formatCompactINR(totalInvested)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-1 rounded-xl bg-[#16A36A]/[0.09] px-2.5 py-1.5 text-[11px] tabular-nums dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15">
          <span className="flex min-w-0 items-center gap-1.5 font-semibold text-[#128556] dark:text-[#4ADE80]">
            <span className="size-2 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
            <span className="truncate">Returns {returnsRounded}%</span>
          </span>
          <span className="shrink-0 font-bold text-[#128556] dark:text-[#34D399]">
            +{formatCompactINR(estimatedReturns)}
          </span>
        </div>
      </div>
    </div>
  );
}

export interface SipGrowthChartProps {
  chartId: string;
  breakdown: SipYearPoint[];
  baselineBreakdown?: SipYearPoint[];
  maxTenureYears: number;
  title?: string;
  subtitle?: string;
  chartHeight?: number;
  className?: string;
}

export function SipGrowthChart({
  chartId,
  breakdown,
  baselineBreakdown,
  maxTenureYears,
  title = "Year-by-Year Growth",
  subtitle,
  chartHeight = 190,
  className,
}: SipGrowthChartProps) {
  const [viewMode, setViewMode] = React.useState<"curve" | "yearly">("curve");
  const chartTheme = useChartTheme();

  const safeId = chartId.replace(/[^a-zA-Z0-9_-]/g, "") || "default";
  const valueGradientId = `sip-val-${safeId}`;
  const investedGradientId = `sip-inv-${safeId}`;

  const hasStepUp = Boolean(
    baselineBreakdown && baselineBreakdown.length === breakdown.length
  );

  const chartData = React.useMemo<SipChartPoint[]>(() => {
    return breakdown.map((point, idx) => ({
      yearLabel: `Yr ${point.year}`,
      tooltipTitle: `Year ${point.year}`,
      invested: point.invested,
      returns: point.returns,
      totalValue: point.totalValue,
      baselineTotalValue: hasStepUp
        ? baselineBreakdown?.[idx]?.totalValue
        : undefined,
      isFinalYear: idx === breakdown.length - 1,
    }));
  }, [baselineBreakdown, breakdown, hasStepUp]);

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
            {subtitle ?? `Corpus path to Yr ${maxTenureYears}`}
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
                  id={investedGradientId}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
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
                  <SipGrowthTooltip
                    viewMode="curve"
                    hasStepUp={hasStepUp}
                    chartTheme={chartTheme}
                  />
                }
                wrapperStyle={{ zIndex: 20 }}
              />

              {hasStepUp ? (
                <Line
                  type="monotone"
                  dataKey="baselineTotalValue"
                  name="Without Step-Up"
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
                    key={`sip-dot-${dotProps.index ?? "x"}`}
                    cx={dotProps.cx}
                    cy={dotProps.cy}
                    payload={dotProps.payload as SipChartPoint | undefined}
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
                dataKey="invested"
                name="Total Invested"
                stroke={chartTheme.principalColor}
                strokeWidth={2.5}
                fill={`url(#${investedGradientId})`}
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
                  <SipGrowthTooltip
                    viewMode="yearly"
                    hasStepUp={false}
                    chartTheme={chartTheme}
                  />
                }
                wrapperStyle={{ zIndex: 20 }}
              />
              <Bar
                dataKey="invested"
                name="Total Invested"
                stackId="corpus"
                fill={chartTheme.principalColor}
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="returns"
                name="Est. Returns"
                stackId="corpus"
                fill={chartTheme.gainColor}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Bottom Legend Pills Matched to Active View */}
      {viewMode === "curve" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3A5F]/[0.06] px-2.5 py-1 text-[11px] font-semibold text-[#1F3A5F] dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
            <span>Total Invested</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16A36A]/[0.09] px-2.5 py-1 text-[11px] font-semibold text-[#128556] dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            <span className="size-2 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
            <span>Total Value</span>
          </span>
          {hasStepUp ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-1 text-[10.5px] font-semibold text-slate-500 dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-300">
              <span className="inline-block w-3 border-t-2 border-dashed border-[#94A3B8] dark:border-slate-500" />
              <span>Without Step-Up</span>
            </span>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-[#223654]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F3A5F]/[0.06] px-2.5 py-1 text-[11px] font-semibold text-[#1F3A5F] dark:border dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200">
            <span className="size-2 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
            <span>Total Invested</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16A36A]/[0.09] px-2.5 py-1 text-[11px] font-semibold text-[#128556] dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
            <span className="size-2 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
            <span>Est. Returns</span>
          </span>
        </div>
      )}
    </div>
  );
}
