import { CircularGrowthMark } from "@/components/brand/logo";

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full border-t border-[#2A4A75] bg-[#1F3A5F] text-white/85 dark:border-[#1E324F] dark:bg-[#0E1B2E] dark:text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          {/* Left: WealthGrid Emblem + Wordmark */}
          <div className="inline-flex items-center gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/95 p-0.5 shadow-xs">
              <CircularGrowthMark className="size-6" />
            </span>
            <span className="text-base font-bold tracking-tight">
              <span className="text-white">Wealth</span>
              <span className="text-[#22C55E] dark:text-[#34D399]">Grid</span>
            </span>
          </div>

          {/* Right: Copyright */}
          <p className="text-xs text-white/70 dark:text-slate-400">
            &copy; 2026 WealthGrid. All rights reserved.
          </p>
        </div>

        {/* Bottom Disclaimer Strip */}
        <div className="mt-4 border-t border-white/10 pt-3.5 dark:border-[#1E324F]">
          <p className="text-xs leading-relaxed text-white/60 dark:text-slate-400">
            All calculations are estimates for educational and planning purposes
            only, not financial advice or guaranteed quotations. Actual returns,
            payouts, or EMIs may vary based on market performance, institutional
            rules, and applicable taxes.
          </p>
        </div>
      </div>
    </footer>
  );
}
