"use client";

import * as React from "react";
import { useTheme } from "@/components/layout/ThemeProvider";

export interface ChartThemeTokens {
  isDark: boolean;
  principalColor: string;
  principalGradientEnd: string;
  gainColor: string;
  gainGradientEnd: string;
  interestAmber: string;
  interestAmberGradientEnd: string;
  baselineDashed: string;
  gridStroke: string;
  axisTick: string;
  axisLine: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
  donutTrack: string;
  dotStroke: string;
}

const LIGHT_CHART_THEME: ChartThemeTokens = {
  isDark: false,
  principalColor: "#1F3A5F",
  principalGradientEnd: "#2C4F7C",
  gainColor: "#16A36A",
  gainGradientEnd: "#22C55E",
  interestAmber: "#D97706",
  interestAmberGradientEnd: "#F59E0B",
  baselineDashed: "#94A3B8",
  gridStroke: "#E2E8F0",
  axisTick: "#64748B",
  axisLine: "#E2E8F0",
  tooltipBg: "#FFFFFF",
  tooltipBorder: "#E2E8F0",
  tooltipText: "#0F172A",
  donutTrack: "#F1F5F9",
  dotStroke: "#FFFFFF",
};

const DARK_CHART_THEME: ChartThemeTokens = {
  isDark: true,
  principalColor: "#4F83BA",
  principalGradientEnd: "#6FA1D4",
  gainColor: "#22C55E",
  gainGradientEnd: "#34D399",
  interestAmber: "#F59E0B",
  interestAmberGradientEnd: "#FBBF24",
  baselineDashed: "#64748B",
  gridStroke: "#223654",
  axisTick: "#94A3B8",
  axisLine: "#223654",
  tooltipBg: "#0F1D31",
  tooltipBorder: "#284366",
  tooltipText: "#F1F5F9",
  donutTrack: "#1E324F",
  dotStroke: "#111E33",
};

export function useChartTheme(): ChartThemeTokens {
  const { theme } = useTheme();
  return React.useMemo(
    () => (theme === "dark" ? DARK_CHART_THEME : LIGHT_CHART_THEME),
    [theme]
  );
}
