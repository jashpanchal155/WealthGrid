"use client";

import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  buildGrowthTimelineData,
  buildPrincipalVsInterestData,
  type PrincipalVsInterestDatum,
} from "@/lib/finance/chart-helpers";
import type { FDCalculationResult } from "@/lib/finance/types";
import { formatCompactINR, formatINR } from "@/lib/format";

interface FDChartsProps {
  results: FDCalculationResult[];
}

interface TooltipItem {
  name?: string;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
  payload?: PrincipalVsInterestDatum;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<TooltipItem>;
}

const FD_LINE_COLORS = [
  "#16A36A",
  "#0EA5E9",
  "#0D9488",
  "#64748B",
  "#3B82F6",
  "#475569",
];

function PrincipalInterestTooltip({
  active,
  label,
  payload,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload;
  if (!datum) return null;

  return (
    <div className="min-w-52 rounded-lg border border-border bg-card p-3 text-xs shadow-md">
      <p className="mb-2 font-semibold text-foreground">{label}</p>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-xs bg-[#1F3A5F]" />
            Principal
          </span>
          <span className="font-medium text-foreground tabular-nums">
            {formatINR(datum.principal, 2)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2.5 rounded-xs bg-[#16A36A]" />
            Total Interest
          </span>
          <span className="font-medium text-accent-growth tabular-nums">
            +{formatINR(datum.interest, 2)}
          </span>
        </div>
        <div className="mt-1.5 flex items-center justify-between gap-4 border-t border-border pt-1.5">
          <span className="font-medium text-foreground">Total Value</span>
          <span className="font-bold text-primary tabular-nums">
            {formatINR(datum.totalValue, 2)}
          </span>
        </div>
      </div>
    </div>
  );
}

function GrowthTimelineTooltip({
  active,
  label,
  payload,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="min-w-56 rounded-lg border border-border bg-card p-3 text-xs shadow-md">
      <p className="mb-2 font-semibold text-foreground">{label}</p>
      <div className="space-y-1.5">
        {payload.map((entry) => {
          const numericVal =
            typeof entry.value === "number"
              ? entry.value
              : Number(entry.value ?? 0);
          const isTotal = entry.dataKey === "totalPortfolio";

          return (
            <div
              key={String(entry.dataKey ?? entry.name)}
              className="flex items-center justify-between gap-4"
            >
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: entry.color ?? "#1F3A5F" }}
                />
                <span className={isTotal ? "font-semibold text-foreground" : ""}>
                  {entry.name}
                </span>
              </span>
              <span
                className={
                  isTotal
                    ? "font-bold text-primary tabular-nums"
                    : "font-medium text-foreground tabular-nums"
                }
              >
                {formatINR(numericVal, 2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FDCharts({ results }: FDChartsProps) {
  const barData = buildPrincipalVsInterestData(results);
  const { data: timelineData, series } = buildGrowthTimelineData(results);
  const hasMultipleFds = results.length > 1;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Chart 1: Principal vs. Interest Breakdown */}
      <Card className="min-w-0 border border-border bg-card shadow-xs ring-0">
        <CardHeader className="border-b border-border/70 pb-3.5">
          <CardTitle className="text-base font-semibold text-foreground">
            Principal vs. Interest Breakdown
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Invested principal stacked with total interest earned per FD
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5 pb-4">
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={barData}
                margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="name"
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
                  content={<PrincipalInterestTooltip />}
                  cursor={{ fill: "#F1F5F9" }}
                />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />
                <Bar
                  dataKey="principal"
                  name="Principal"
                  stackId="fd"
                  fill="#1F3A5F"
                  radius={[0, 0, 4, 4]}
                  maxBarSize={56}
                />
                <Bar
                  dataKey="interest"
                  name="Total Interest"
                  stackId="fd"
                  fill="#16A36A"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={56}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Chart 2: Growth Over Time */}
      <Card className="min-w-0 border border-border bg-card shadow-xs ring-0">
        <CardHeader className="border-b border-border/70 pb-3.5">
          <CardTitle className="text-base font-semibold text-foreground">
            Growth Over Time
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {hasMultipleFds
              ? "Total portfolio balance and individual FD progression over time"
              : "Deposit balance progression from start to maturity"}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5 pb-4">
          <div className="h-[300px] w-full min-w-0">
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart
                data={timelineData}
                margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
              >
                <defs>
                  <linearGradient
                    id="fdPortfolioFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#1F3A5F" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#1F3A5F" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient
                    id="fdSingleFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#16A36A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#16A36A" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  dataKey="label"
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
                <Tooltip content={<GrowthTimelineTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />

                {hasMultipleFds ? (
                  <>
                    <Area
                      type="monotone"
                      dataKey="totalPortfolio"
                      name="Total Portfolio"
                      stroke="#1F3A5F"
                      strokeWidth={2.5}
                      fill="url(#fdPortfolioFill)"
                      dot={{ r: 3, fill: "#1F3A5F" }}
                      activeDot={{ r: 5 }}
                    />
                    {series.map((fdSeries, index) => {
                      const color =
                        FD_LINE_COLORS[index % FD_LINE_COLORS.length];
                      return (
                        <Line
                          key={fdSeries.id}
                          type="monotone"
                          dataKey={fdSeries.key}
                          name={fdSeries.name}
                          stroke={color}
                          strokeWidth={2}
                          dot={{ r: 2.5, fill: color }}
                          activeDot={{ r: 4.5 }}
                        />
                      );
                    })}
                  </>
                ) : (
                  <Area
                    type="monotone"
                    dataKey={series[0]?.key ?? "totalPortfolio"}
                    name={series[0]?.name ?? "Deposit Balance"}
                    stroke="#16A36A"
                    strokeWidth={2.5}
                    fill="url(#fdSingleFill)"
                    dot={{ r: 3.5, fill: "#16A36A" }}
                    activeDot={{ r: 5.5 }}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
