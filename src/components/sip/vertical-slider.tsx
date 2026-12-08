"use client";

import * as React from "react";
import { cn } from "cn";

interface VerticalSliderProps {
  id?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (nextValue: number) => void;
  ariaLabel: string;
  ariaValueText?: string;
  trackFillClassName?: string;
  thumbClassName?: string;
  className?: string;
}

const GAUGE_TICKS = [10, 30, 50, 70, 90] as const;

function getStepPrecision(step: number): number {
  const stepStr = step.toString();
  const dotIdx = stepStr.indexOf(".");
  return dotIdx === -1 ? 0 : stepStr.length - dotIdx - 1;
}

function clampAndSnap(
  rawValue: number,
  min: number,
  max: number,
  step: number
): number {
  const safeMin = Math.min(min, max);
  const safeMax = Math.max(min, max);
  const clamped = Math.min(safeMax, Math.max(safeMin, rawValue));
  const safeStep = step > 0 ? step : 1;
  const steps = Math.round((clamped - safeMin) / safeStep);
  const snapped = Math.min(
    safeMax,
    Math.max(safeMin, safeMin + steps * safeStep)
  );
  const precision = getStepPrecision(safeStep);
  return Number(snapped.toFixed(precision));
}

export function VerticalSlider({
  id,
  value,
  min,
  max,
  step,
  onChange,
  ariaLabel,
  ariaValueText,
  trackFillClassName = "bg-gradient-to-t from-[#1F3A5F] to-[#16A36A]",
  thumbClassName = "border-[#1F3A5F]",
  className,
}: VerticalSliderProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const safeValue = Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : min;
  const span = max > min ? max - min : 1;
  const percent = Math.min(100, Math.max(0, ((safeValue - min) / span) * 100));

  const updateFromClientY = React.useCallback(
    (clientY: number) => {
      const trackEl = trackRef.current;
      if (!trackEl) return;
      const rect = trackEl.getBoundingClientRect();
      if (rect.height <= 0) return;

      const ratio = Math.min(
        1,
        Math.max(0, (rect.bottom - clientY) / rect.height)
      );
      const next = clampAndSnap(min + ratio * (max - min), min, max, step);
      onChange(next);
    },
    [max, min, onChange, step]
  );

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientY(e.clientY);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateFromClientY(e.clientY);
  }

  function handlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    let delta = 0;
    let nextDirect: number | null = null;

    switch (e.key) {
      case "ArrowUp":
      case "ArrowRight":
        delta = step;
        break;
      case "ArrowDown":
      case "ArrowLeft":
        delta = -step;
        break;
      case "PageUp":
        delta = step * 10;
        break;
      case "PageDown":
        delta = -step * 10;
        break;
      case "Home":
        nextDirect = min;
        break;
      case "End":
        nextDirect = max;
        break;
      default:
        return;
    }

    e.preventDefault();
    const nextVal =
      nextDirect !== null
        ? nextDirect
        : clampAndSnap(safeValue + delta, min, max, step);
    onChange(nextVal);
  }

  return (
    <div
      id={id}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={safeValue}
      aria-valuetext={ariaValueText}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className={cn(
        "group/slider relative flex h-48 w-11 cursor-pointer touch-none select-none items-center justify-center py-2.5 outline-none",
        className
      )}
    >
      <div
        ref={trackRef}
        className="relative h-full w-2.5 rounded-full bg-slate-200/80 shadow-inner dark:bg-[#1E324F]"
      >
        {/* 5 subtle instrument gauge tick marks along the right side of track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-full ml-1.5 flex flex-col justify-between py-2"
        >
          {GAUGE_TICKS.map((tick) => (
            <span
              key={tick}
              className="block h-[1px] w-1.5 bg-slate-300/80 dark:bg-slate-600/80"
            />
          ))}
        </div>

        {/* Active bottom-to-top fill */}
        <div
          className={cn(
            "absolute inset-x-0 bottom-0 rounded-full",
            trackFillClassName
          )}
          style={{ height: `${percent}%` }}
        />

        {/* Tactile thumb handle */}
        <div
          className={cn(
            "pointer-events-none absolute left-1/2 h-5 w-5 -translate-x-1/2 translate-y-1/2 rounded-full border-[3px] bg-white shadow-[0_2px_8px_rgba(15,23,42,0.22)] ring-4 ring-transparent transition-all group-hover/slider:ring-[#16A36A]/15 group-focus-visible/slider:ring-[#16A36A]/25 active:scale-110 dark:bg-[#0B1422] dark:shadow-[0_2px_10px_rgba(0,0,0,0.45)]",
            thumbClassName,
            isDragging && "scale-110 ring-[#16A36A]/20"
          )}
          style={{ bottom: `${percent}%` }}
        />
      </div>
    </div>
  );
}
