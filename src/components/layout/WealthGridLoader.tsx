import { cn } from "cn";

export interface WealthGridLoaderProps {
  visible?: boolean;
}

export function WealthGridLoader({ visible = true }: WealthGridLoaderProps) {
  return (
    <>
      {/* 1. Top Indeterminate Progress Bar */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed top-0 right-0 left-0 z-[100] h-[3px] overflow-hidden bg-slate-200/50 transition-opacity duration-300 ease-out dark:bg-[#1E324F]/60",
          visible ? "opacity-100" : "opacity-0"
        )}
      >
        <div className="wg-progress-slide h-full w-2/5 rounded-full bg-gradient-to-r from-[#1F3A5F] via-[#16A36A] to-[#22C55E] dark:from-[#4F83BA] dark:via-[#22C55E] dark:to-[#34D399]" />
      </div>

      {/* 2. Full-Screen Frosted Brand Overlay */}
      <div
        role={visible ? "status" : undefined}
        aria-live={visible ? "polite" : undefined}
        aria-label={visible ? "Loading WealthGrid" : undefined}
        aria-hidden={!visible}
        className={cn(
          "fixed inset-0 z-[90] flex items-center justify-center bg-[#F8FAFC]/88 backdrop-blur-md transition-opacity duration-300 ease-out dark:bg-[#0B1422]/90",
          visible ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      >
        <div className="flex flex-col items-center select-none">
          {/* Center Emblem Framed by Rotating Emerald/Navy Ring */}
          <div className="relative flex h-24 w-24 items-center justify-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 96 96"
              fill="none"
              className="wg-ring-spin pointer-events-none absolute inset-0 h-full w-full"
            >
              <circle
                cx="48"
                cy="48"
                r="45"
                strokeWidth="2"
                className="stroke-[#E2E8F0] dark:stroke-[#1E324F]"
              />
              <circle
                cx="48"
                cy="48"
                r="45"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="68 215"
                strokeDashoffset="0"
                className="stroke-[#16A36A] dark:stroke-[#22C55E]"
              />
              <circle
                cx="48"
                cy="48"
                r="45"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="42 241"
                strokeDashoffset="-142"
                className="stroke-[#1F3A5F] dark:stroke-[#4F83BA]"
              />
            </svg>

            <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-slate-200/80 bg-white shadow-lg shadow-[#1F3A5F]/10 dark:border-[#223654] dark:bg-[#111E33] dark:shadow-black/30">
              {/* 3 Ascending Rounded Growth Bars */}
              <div
                aria-hidden="true"
                className="flex h-9 items-end gap-1.5"
              >
                <span className="wg-bar-wave h-4 w-2 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]" />
                <span className="wg-bar-wave h-6 w-2 rounded-full bg-[#25537A] [animation-delay:140ms] dark:bg-[#2B7A8C]" />
                <span className="wg-bar-wave h-9 w-2 rounded-full bg-[#16A36A] [animation-delay:280ms] dark:bg-[#22C55E]" />
              </div>
            </div>
          </div>

          {/* Crisp Wordmark */}
          <p className="mt-4 text-xl font-bold tracking-tight">
            <span className="text-[#1F3A5F] dark:text-slate-100">Wealth</span>
            <span className="text-[#16A36A] dark:text-[#22C55E]">Grid</span>
          </p>

          {/* Sleek Shimmer Pill */}
          <div
            aria-hidden="true"
            className="mt-2 h-1 w-24 overflow-hidden rounded-full bg-slate-200 dark:bg-[#1E324F]"
          >
            <div className="wg-shimmer h-full w-1/2 rounded-full bg-[#16A36A] dark:bg-[#22C55E]" />
          </div>
        </div>
      </div>
    </>
  );
}
