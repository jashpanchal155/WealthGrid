"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "cn";

export type ThemeMode = "light" | "dark";

export const WEALTHGRID_THEME_STORAGE_KEY = "wealthgrid-theme";

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = React.createContext<ThemeContextValue>({
  theme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

function applyDomTheme(next: ThemeMode) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", next === "dark");
}

function persistTheme(next: ThemeMode) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WEALTHGRID_THEME_STORAGE_KEY, next);
  } catch {
    // Ignore storage access restrictions
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = React.useState<ThemeMode>("light");

  React.useEffect(() => {
    const isDarkActive = document.documentElement.classList.contains("dark");
    const syncTimer = setTimeout(() => {
      setThemeState(isDarkActive ? "dark" : "light");
    }, 0);
    return () => clearTimeout(syncTimer);
  }, []);

  const setTheme = React.useCallback((next: ThemeMode) => {
    applyDomTheme(next);
    persistTheme(next);
    setThemeState(next);
  }, []);

  const toggleTheme = React.useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      applyDomTheme(next);
      persistTheme(next);
      return next;
    });
  }, []);

  const value = React.useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
    }),
    [setTheme, theme, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return React.useContext(ThemeContext);
}

export interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white shadow-xs backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16A36A]/60 dark:border-[#284366] dark:bg-[#16263F] dark:text-slate-100 dark:hover:bg-[#1E3354]",
        className
      )}
    >
      <Sun className="hidden size-4 text-amber-300 dark:block" />
      <Moon className="block size-4 dark:hidden" />
    </button>
  );
}
