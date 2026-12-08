import * as React from "react";
import { cn } from "cn";

export type LogoSize = "sm" | "md" | "lg";

interface CircularGrowthMarkProps {
  className?: string;
}

/**
 * Standalone circular navy-and-green growth emblem for WealthGrid.
 * Contains no embedded text so it scales cleanly from 16px favicons to hero badges.
 */
export function CircularGrowthMark({ className }: CircularGrowthMarkProps) {
  const clipId = React.useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="100" cy="100" r="65" />
        </clipPath>
      </defs>

      {/* Outer-left, top & bottom interlocking navy ring */}
      <path
        d="M 154 41 A 83 83 0 1 0 156 149 A 76 74 0 1 1 154 41 Z"
        className="fill-[#1F3A5F] dark:fill-[#4F83BA]"
      />

      {/* Inner-right secondary navy arc */}
      <path
        d="M 160 66 A 69 69 0 0 1 102 169 A 64 64 0 0 0 157 66 Z"
        className="fill-[#1F3A5F] dark:fill-[#4F83BA]"
      />

      {/* Inner top-left emerald green crescent */}
      <path
        d="M 32 126 A 73 73 0 0 1 149 46 A 68 68 0 0 0 35 126 Z"
        className="fill-[#16A36A] dark:fill-[#22C55E]"
      />

      {/* Outer right & bottom emerald green interlocking crescent */}
      <path
        d="M 167 56 A 84 84 0 0 1 92 184 A 78 78 0 0 0 163 59 Z"
        className="fill-[#16A36A] dark:fill-[#22C55E]"
      />

      {/* Ascending compounding bar chart clipped cleanly to the inner circle */}
      <g
        clipPath={`url(#${clipId})`}
        className="fill-[#1F3A5F] dark:fill-[#4F83BA]"
      >
        <rect x="46" y="132" width="15" height="40" rx="1.5" />
        <rect x="68" y="114" width="15" height="58" rx="1.5" />
        <rect x="90" y="124" width="15" height="48" rx="1.5" />
        <rect x="112" y="96" width="15" height="76" rx="1.5" />
        <polygon points="134,82 149,66 149,172 134,172" />
      </g>

      {/* Left navy trendline segment & node */}
      <path
        d="M 38 128 L 58 112 L 78 96 L 94 111"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-[#1F3A5F] dark:stroke-[#4F83BA]"
      />
      <circle
        cx="58"
        cy="112"
        r="5.5"
        strokeWidth="3.5"
        className="fill-white stroke-[#1F3A5F] dark:fill-[#0B1422] dark:stroke-[#4F83BA]"
      />

      {/* Sprouting emerald green plant with 3 geometric leaves */}
      <path
        d="M 98 118 L 98 72"
        stroke="#16A36A"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Center vertical leaf */}
      <path
        d="M 98 74 C 84 62 84 47 98 37 C 112 47 112 62 98 74 Z"
        fill="#16A36A"
      />
      <path
        d="M 98 70 L 98 44"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Left leaf */}
      <path
        d="M 97 95 C 76 93 64 81 64 62 C 82 64 94 74 97 95 Z"
        fill="#16A36A"
      />
      <path
        d="M 94 91 Q 79 79 68 67"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Right leaf */}
      <path
        d="M 99 88 C 102 68 114 58 131 56 C 130 74 118 86 99 88 Z"
        fill="#16A36A"
      />
      <path
        d="M 102 85 Q 114 72 126 60"
        stroke="#FFFFFF"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Green middle trendline rising from stem with node & accent branch */}
      <path
        d="M 98 117 L 123 89 L 134 77"
        stroke="#16A36A"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 127 84 Q 138 73 140 60"
        stroke="#16A36A"
        strokeWidth="2.75"
        strokeLinecap="round"
      />
      <circle cx="140" cy="60" r="4" fill="#16A36A" />
      <circle
        cx="123"
        cy="89"
        r="5.5"
        fill="#FFFFFF"
        stroke="#16A36A"
        strokeWidth="3.5"
      />

      {/* Sweeping navy upper-right growth arrow */}
      <path
        d="M 131 80 L 158 47"
        strokeWidth="5.5"
        strokeLinecap="round"
        className="stroke-[#1F3A5F] dark:stroke-[#4F83BA]"
      />
      <polygon
        points="166,37 148,43 162,55"
        className="fill-[#1F3A5F] dark:fill-[#4F83BA]"
      />
    </svg>
  );
}

interface CircularGrowthLogoProps {
  className?: string;
  markClassName?: string;
  size?: LogoSize;
  showWordmark?: boolean;
  orientation?: "horizontal" | "vertical";
}

const MARK_SIZE_CLASSES: Record<LogoSize, string> = {
  sm: "size-7",
  md: "size-9",
  lg: "w-[68px] h-[68px]",
};

const WORDMARK_SIZE_CLASSES: Record<LogoSize, string> = {
  sm: "text-sm",
  md: "text-lg",
  lg: "text-2xl",
};

export function CircularGrowthLogo({
  className,
  markClassName,
  size = "md",
  showWordmark = true,
  orientation = "horizontal",
}: CircularGrowthLogoProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center select-none",
        orientation === "vertical" ? "flex-col gap-2.5" : "gap-2.5",
        className
      )}
    >
      <CircularGrowthMark
        className={cn(MARK_SIZE_CLASSES[size], markClassName)}
      />
      {showWordmark ? (
        <span
          className={cn(
            "font-sans font-bold tracking-tight leading-none",
            WORDMARK_SIZE_CLASSES[size]
          )}
        >
          <span className="text-[#1F3A5F] dark:text-slate-100">Wealth</span>
          <span className="text-[#16A36A] dark:text-[#22C55E]">Grid</span>
        </span>
      ) : null}
    </span>
  );
}
