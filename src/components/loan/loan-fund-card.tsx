"use client";

import * as React from "react";
import {
  Controller,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import {
  AlertTriangle,
  ArrowLeftRight,
  Link2,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  TrendingDown,
} from "lucide-react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  computeStandardEmi,
  formatTenureMonths,
  getDynamicEmiBounds,
  solveTenureFromEmi,
  type LoanDriver,
  type LoanItemResult,
} from "@/lib/finance/loan";
import { formatCompactINR, formatINR } from "@/lib/format";
import {
  LOAN_PRESETS,
  type LoanFormItem,
  type LoanPortfolioFormValues,
} from "@/lib/schemas/loan-schema";

interface LoanFundCardProps {
  index: number;
  control: Control<LoanPortfolioFormValues>;
  register: UseFormRegister<LoanPortfolioFormValues>;
  setValue: UseFormSetValue<LoanPortfolioFormValues>;
  errors?: FieldErrors<LoanFormItem>;
  result?: LoanItemResult;
  canRemove: boolean;
  onRemove: () => void;
  className?: string;
}

function parseNumericInput(value: string): number {
  if (value === "" || value === null || value === undefined) {
    return Number.NaN;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

const ROW_INPUT_PILL =
  "flex items-center gap-1 rounded-lg border border-slate-200/90 bg-white px-2.5 py-1 shadow-2xs focus-within:border-[#16A36A] focus-within:ring-2 focus-within:ring-[#16A36A]/20 dark:border-[#263D5E] dark:bg-[#16263F]";

const ROW_NUMBER_INPUT =
  "w-full min-w-0 bg-transparent text-right text-sm font-bold text-[#1F3A5F] tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none dark:text-slate-100";

const SLIDER_BASE =
  "py-1 **:data-[slot=slider-track]:h-1.5 **:data-[slot=slider-track]:bg-slate-200/90 dark:**:data-[slot=slider-track]:bg-[#1E324F] **:data-[slot=slider-thumb]:size-4 **:data-[slot=slider-thumb]:border-2 **:data-[slot=slider-thumb]:shadow-sm";

export function LoanFundCard({
  index,
  control,
  register,
  setValue,
  errors,
  result,
  canRemove,
  onRemove,
  className,
}: LoanFundCardProps) {
  const item = useWatch({
    control,
    name: `items.${index}`,
  });

  const driver: LoanDriver = item?.driver === "emi" ? "emi" : "tenure";
  const loanAmount =
    typeof item?.loanAmount === "number" && Number.isFinite(item.loanAmount)
      ? item.loanAmount
      : 5_000_000;
  const interestRate =
    typeof item?.interestRate === "number" && Number.isFinite(item.interestRate)
      ? item.interestRate
      : 8.5;
  const tenureYears =
    typeof item?.tenureYears === "number" && Number.isFinite(item.tenureYears)
      ? item.tenureYears
      : 20;
  const monthlyEmiBudget =
    typeof item?.monthlyEmiBudget === "number" &&
    Number.isFinite(item.monthlyEmiBudget)
      ? item.monthlyEmiBudget
      : Math.round(computeStandardEmi(loanAmount, interestRate, tenureYears));
  const prepaymentEnabled = Boolean(item?.prepaymentEnabled);
  const annualPrepayment =
    typeof item?.annualPrepayment === "number" &&
    Number.isFinite(item.annualPrepayment)
      ? item.annualPrepayment
      : 0;

  const baseId = `loan-${index}`;

  const { minEmi, maxEmi } = React.useMemo(
    () => getDynamicEmiBounds(loanAmount, interestRate),
    [loanAmount, interestRate]
  );

  const emiSliderStep = maxEmi - minEmi > 50_000 ? 500 : 100;

  const totalMonthsFromTenure = Math.max(1, Math.round(tenureYears * 12));
  const showFractionalMonthsBadge = totalMonthsFromTenure % 12 !== 0;

  const validationError =
    errors?.name?.message ??
    errors?.loanAmount?.message ??
    errors?.interestRate?.message ??
    errors?.tenureYears?.message ??
    errors?.monthlyEmiBudget?.message ??
    errors?.annualPrepayment?.message;

  function syncForAmountOrRate(nextAmount: number, nextRate: number) {
    if (driver === "tenure") {
      const nextEmi = Math.round(
        computeStandardEmi(nextAmount, nextRate, tenureYears)
      );
      setValue(`items.${index}.monthlyEmiBudget`, Math.max(100, nextEmi), {
        shouldValidate: true,
      });
    } else {
      const solved = solveTenureFromEmi(
        nextAmount,
        nextRate,
        monthlyEmiBudget
      );
      if (!solved.isInfiniteTrap && solved.tenureYears >= 0.08) {
        setValue(
          `items.${index}.tenureYears`,
          Math.min(50, solved.tenureYears),
          { shouldValidate: true }
        );
      }
    }
  }

  function syncFromTenure(nextYears: number) {
    setValue(`items.${index}.driver`, "tenure");
    const nextEmi = Math.round(
      computeStandardEmi(loanAmount, interestRate, nextYears)
    );
    setValue(`items.${index}.monthlyEmiBudget`, Math.max(100, nextEmi), {
      shouldValidate: true,
    });
  }

  function syncFromEmi(nextEmi: number) {
    setValue(`items.${index}.driver`, "emi");
    const solved = solveTenureFromEmi(loanAmount, interestRate, nextEmi);
    if (!solved.isInfiniteTrap && solved.tenureYears >= 0.08) {
      setValue(
        `items.${index}.tenureYears`,
        Math.min(50, solved.tenureYears),
        { shouldValidate: true }
      );
    }
  }

  function handlePresetClick(presetKey: (typeof LOAN_PRESETS)[number]["key"]) {
    const preset = LOAN_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;

    setValue(`items.${index}.driver`, "tenure");
    setValue(`items.${index}.name`, preset.name, { shouldValidate: true });
    setValue(`items.${index}.loanAmount`, preset.loanAmount, {
      shouldValidate: true,
    });
    setValue(`items.${index}.interestRate`, preset.interestRate, {
      shouldValidate: true,
    });
    setValue(`items.${index}.tenureYears`, preset.tenureYears, {
      shouldValidate: true,
    });
    setValue(`items.${index}.monthlyEmiBudget`, preset.monthlyEmiBudget, {
      shouldValidate: true,
    });
  }

  return (
    <section
      aria-label={`Loan ${index + 1} settings`}
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.10)] dark:border-[#223654] dark:bg-[#111E33]",
        className
      )}
    >
      {/* A. Solid Navy Card Header Bar (#284B7B matching SIP 1 card) */}
      <div className="flex items-center gap-3 border-b border-[#1F3A5F]/40 bg-[#284B7B] px-4 py-3 dark:border-[#284366] dark:bg-[#193152]">
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white text-xs font-extrabold text-[#128556] shadow-xs tabular-nums dark:border-[#284366] dark:bg-[#111E33] dark:text-[#34D399]"
        >
          {index + 1}
        </span>

        <input
          id={`${baseId}-name`}
          type="text"
          placeholder={`Loan ${index + 1} (e.g., Home Loan)`}
          aria-label={`Loan name for Loan ${index + 1}`}
          aria-invalid={Boolean(errors?.name)}
          className="min-w-0 flex-1 rounded-lg border border-white/80 bg-white px-3 py-1.5 text-sm font-semibold text-[#1F3A5F] outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/20 dark:border-[#284366] dark:bg-[#16263F] dark:text-slate-100 dark:placeholder:text-slate-400"
          {...register(`items.${index}.name`)}
        />

        <button
          type="button"
          disabled={!canRemove}
          onClick={onRemove}
          aria-label={`Remove Loan ${index + 1}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white disabled:pointer-events-none disabled:opacity-40"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      {/* B. Top Sub-Bar: Quick Presets + Muted Live Sync Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-[#F8FAFC] px-4 py-2.5 dark:border-[#223654] dark:bg-[#0E192B]">
        <div
          role="group"
          aria-label={`Quick presets for Loan ${index + 1}`}
          className="flex flex-wrap items-center gap-1.5"
        >
          {LOAN_PRESETS.map((preset) => {
            const isActive =
              loanAmount === preset.loanAmount &&
              interestRate === preset.interestRate &&
              tenureYears === preset.tenureYears &&
              (item?.name ?? "").trim().toLowerCase() ===
                preset.name.toLowerCase();
            return (
              <button
                key={preset.key}
                type="button"
                onClick={() => handlePresetClick(preset.key)}
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors",
                  isActive
                    ? "border-[#1F3A5F] bg-[#1F3A5F] text-white shadow-2xs dark:border-[#4F83BA] dark:bg-[#4F83BA]"
                    : "border-slate-200/90 bg-white text-[#1F3A5F] hover:border-[#1F3A5F]/30 hover:bg-[#EEF5FC] dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200 dark:hover:border-[#4F83BA]/50 dark:hover:bg-[#1D3252]"
                )}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-500 dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-300">
          <ArrowLeftRight className="size-3 text-[#16A36A] dark:text-[#34D399]" />
          <span>Tenure &amp; EMI synced</span>
        </span>
      </div>

      {/* C. 4 Stacked Horizontal Slider Rows */}
      <div className="flex flex-1 flex-col justify-between gap-2.5 p-4">
        {/* Row 1 — LOAN AMOUNT */}
        <div className="rounded-xl border border-[#1F3A5F]/15 bg-[#F4F8FC]/75 px-4 py-3 transition-colors hover:border-[#1F3A5F]/30 dark:border-[#263D5E] dark:bg-[#16263F]/65 dark:hover:border-[#4F83BA]/55">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor={`${baseId}-amount`}
              className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]"
              />
              <span>Loan Amount</span>
            </label>

            <div className={cn(ROW_INPUT_PILL, "w-36 sm:w-40")}>
              <span
                aria-hidden="true"
                className="shrink-0 text-xs font-semibold text-slate-400"
              >
                ₹
              </span>
              <input
                id={`${baseId}-amount`}
                type="number"
                inputMode="numeric"
                min={50000}
                max={50000000}
                step={1000}
                aria-invalid={Boolean(errors?.loanAmount)}
                className={ROW_NUMBER_INPUT}
                {...register(`items.${index}.loanAmount`, {
                  setValueAs: parseNumericInput,
                  onChange: (e) => {
                    const nextVal = parseNumericInput(e.target.value);
                    if (Number.isFinite(nextVal) && nextVal > 0) {
                      syncForAmountOrRate(nextVal, interestRate);
                    }
                  },
                })}
              />
            </div>
          </div>

          <Slider
            value={[Math.min(50_000_000, Math.max(50_000, loanAmount))]}
            min={50_000}
            max={50_000_000}
            step={50_000}
            aria-label={`Loan amount for Loan ${index + 1}`}
            onValueChange={(next) => {
              const val = Array.isArray(next) ? next[0] : next;
              if (typeof val === "number" && Number.isFinite(val)) {
                setValue(`items.${index}.loanAmount`, val, {
                  shouldValidate: true,
                });
                syncForAmountOrRate(val, interestRate);
              }
            }}
            className={cn(
              SLIDER_BASE,
              "**:data-[slot=slider-range]:bg-[#1F3A5F] **:data-[slot=slider-thumb]:border-[#1F3A5F] dark:**:data-[slot=slider-range]:bg-[#4F83BA] dark:**:data-[slot=slider-thumb]:border-[#4F83BA]"
            )}
          />

          <div className="mt-1 flex items-center justify-between text-[10px] font-medium text-slate-400 tabular-nums">
            <span>₹50K</span>
            <span>₹5Cr</span>
          </div>
        </div>

        {/* Row 2 — INTEREST RATE */}
        <div className="rounded-xl border border-[#D97706]/20 bg-[#FFFBEB]/65 px-4 py-3 transition-colors hover:border-[#D97706]/40 dark:border-amber-500/25 dark:bg-amber-500/10 dark:hover:border-amber-400/50">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label
              htmlFor={`${baseId}-rate`}
              className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
            >
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-[#D97706] dark:bg-amber-400"
              />
              <span>Interest Rate</span>
            </label>

            <div className={cn(ROW_INPUT_PILL, "w-24 sm:w-28")}>
              <input
                id={`${baseId}-rate`}
                type="number"
                inputMode="decimal"
                min={1}
                max={30}
                step={0.05}
                aria-invalid={Boolean(errors?.interestRate)}
                className={ROW_NUMBER_INPUT}
                {...register(`items.${index}.interestRate`, {
                  setValueAs: parseNumericInput,
                  onChange: (e) => {
                    const nextVal = parseNumericInput(e.target.value);
                    if (Number.isFinite(nextVal) && nextVal >= 0) {
                      syncForAmountOrRate(loanAmount, nextVal);
                    }
                  },
                })}
              />
              <span
                aria-hidden="true"
                className="shrink-0 text-xs font-semibold text-[#D97706] dark:text-amber-400"
              >
                %
              </span>
            </div>
          </div>

          <Slider
            value={[Math.min(30, Math.max(1, interestRate))]}
            min={1}
            max={30}
            step={0.05}
            aria-label={`Interest rate for Loan ${index + 1}`}
            onValueChange={(next) => {
              const val = Array.isArray(next) ? next[0] : next;
              if (typeof val === "number" && Number.isFinite(val)) {
                setValue(`items.${index}.interestRate`, val, {
                  shouldValidate: true,
                });
                syncForAmountOrRate(loanAmount, val);
              }
            }}
            className={cn(
              SLIDER_BASE,
              "**:data-[slot=slider-range]:bg-[#D97706] **:data-[slot=slider-thumb]:border-[#D97706] dark:**:data-[slot=slider-range]:bg-amber-400 dark:**:data-[slot=slider-thumb]:border-amber-400"
            )}
          />

          <div className="mt-1 flex items-center justify-between text-[10px] font-medium text-slate-400 tabular-nums">
            <span>1%</span>
            <span>30%</span>
          </div>
        </div>

        {/* Linked Pair Wrapper: Row 3 (LOAN TENURE) <-> Row 4 (MONTHLY EMI) */}
        <div className="space-y-2 rounded-xl border border-[#16A36A]/25 bg-gradient-to-b from-[#F4F8FC]/60 to-[#EFFAF4]/65 p-2.5 dark:border-[#16A36A]/30 dark:from-[#122238] dark:to-[#0E2623]">
          {/* Row 3 — LOAN TENURE */}
          <div className="rounded-lg border border-[#0F766E]/15 bg-white/95 px-3.5 py-2.5 transition-colors hover:border-[#0F766E]/35 dark:border-[#263D5E] dark:bg-[#111E33]">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <label
                  htmlFor={`${baseId}-tenure`}
                  className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
                  />
                  <span>Loan Tenure</span>
                </label>
                {showFractionalMonthsBadge ? (
                  <span className="rounded-full bg-[#EEF8F8] px-2 py-0.5 text-[10.5px] font-bold text-[#0F766E] tabular-nums dark:border dark:border-[#14B8A6]/30 dark:bg-[#14B8A6]/15 dark:text-[#2DD4BF]">
                    {formatTenureMonths(totalMonthsFromTenure)}
                  </span>
                ) : null}
              </div>

              <div className={cn(ROW_INPUT_PILL, "w-28")}>
                <input
                  id={`${baseId}-tenure`}
                  type="number"
                  inputMode="decimal"
                  min={0.08}
                  max={50}
                  step="any"
                  aria-invalid={Boolean(errors?.tenureYears)}
                  className={ROW_NUMBER_INPUT}
                  {...register(`items.${index}.tenureYears`, {
                    setValueAs: parseNumericInput,
                    onChange: (e) => {
                      const nextVal = parseNumericInput(e.target.value);
                      if (Number.isFinite(nextVal) && nextVal >= 1 / 12) {
                        syncFromTenure(nextVal);
                      } else {
                        setValue(`items.${index}.driver`, "tenure");
                      }
                    },
                  })}
                />
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]"
                >
                  Yrs
                </span>
              </div>
            </div>

            <Slider
              value={[Math.min(30, Math.max(1, tenureYears))]}
              min={1}
              max={30}
              step={0.5}
              aria-label={`Loan tenure in years for Loan ${index + 1}`}
              onValueChange={(next) => {
                const val = Array.isArray(next) ? next[0] : next;
                if (typeof val === "number" && Number.isFinite(val)) {
                  setValue(`items.${index}.tenureYears`, val, {
                    shouldValidate: true,
                  });
                  syncFromTenure(val);
                }
              }}
              className={cn(
                SLIDER_BASE,
                "**:data-[slot=slider-range]:bg-[#0F766E] **:data-[slot=slider-thumb]:border-[#0F766E] dark:**:data-[slot=slider-range]:bg-[#2DD4BF] dark:**:data-[slot=slider-thumb]:border-[#2DD4BF]"
              )}
            />

            <div className="mt-1 flex items-center justify-between text-[10px] font-medium text-slate-400 tabular-nums">
              <span>1 Yr</span>
              <span>30 Yrs</span>
            </div>
          </div>

          {/* Link Bridge Indicator */}
          <div className="flex items-center justify-center">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#16A36A]/25 bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#128556] shadow-2xs dark:border-[#16A36A]/35 dark:bg-[#16263F] dark:text-[#4ADE80]">
              <Link2 className="size-2.5" />
              <span>Linked</span>
            </span>
          </div>

          {/* Row 4 — MONTHLY EMI */}
          <div className="rounded-lg border border-[#16A36A]/20 bg-white/95 px-3.5 py-2.5 transition-colors hover:border-[#16A36A]/45 dark:border-[#16A36A]/30 dark:bg-[#111E33]">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor={`${baseId}-emi`}
                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]"
                />
                <span>Monthly EMI</span>
              </label>

              <div className={cn(ROW_INPUT_PILL, "w-36 sm:w-40")}>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-xs font-semibold text-[#16A36A] dark:text-[#34D399]"
                >
                  ₹
                </span>
                <input
                  id={`${baseId}-emi`}
                  type="number"
                  inputMode="numeric"
                  min={100}
                  max={50000000}
                  step={1}
                  aria-invalid={Boolean(errors?.monthlyEmiBudget)}
                  className={ROW_NUMBER_INPUT}
                  {...register(`items.${index}.monthlyEmiBudget`, {
                    setValueAs: parseNumericInput,
                    onChange: (e) => {
                      const nextVal = parseNumericInput(e.target.value);
                      if (Number.isFinite(nextVal) && nextVal > 0) {
                        syncFromEmi(nextVal);
                      } else {
                        setValue(`items.${index}.driver`, "emi");
                      }
                    },
                  })}
                />
              </div>
            </div>

            <Slider
              value={[Math.min(maxEmi, Math.max(minEmi, monthlyEmiBudget))]}
              min={minEmi}
              max={maxEmi}
              step={emiSliderStep}
              aria-label={`Monthly EMI for Loan ${index + 1}`}
              onValueChange={(next) => {
                const val = Array.isArray(next) ? next[0] : next;
                if (typeof val === "number" && Number.isFinite(val)) {
                  setValue(`items.${index}.monthlyEmiBudget`, val, {
                    shouldValidate: true,
                  });
                  syncFromEmi(val);
                }
              }}
              className={cn(
                SLIDER_BASE,
                "**:data-[slot=slider-range]:bg-[#16A36A] **:data-[slot=slider-thumb]:border-[#16A36A] dark:**:data-[slot=slider-range]:bg-[#22C55E] dark:**:data-[slot=slider-thumb]:border-[#22C55E]"
              )}
            />

            <div className="mt-1 flex items-center justify-between text-[10px] font-medium text-slate-400 tabular-nums">
              <span>{formatCompactINR(minEmi)} (30Y)</span>
              <span>{formatCompactINR(maxEmi)} (1Y)</span>
            </div>
          </div>

          {/* Infinite Loan Inline Warning directly under Row 4 */}
          {result?.isInfiniteTrap ? (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-amber-200/90 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300"
            >
              <AlertTriangle className="size-4 shrink-0 text-[#D97706] dark:text-amber-400" />
              <span>
                Monthly interest is{" "}
                <strong className="font-bold">
                  {formatINR(result.monthlyInterestFloor)}
                </strong>{" "}
                &mdash; enter at least{" "}
                <strong className="font-bold">
                  {formatINR(result.minRequiredEmi)}/mo
                </strong>{" "}
                or adjust Tenure
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {validationError ? (
        <p
          role="alert"
          className="border-t border-rose-100 bg-rose-50/70 px-5 py-2 text-xs font-medium text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
        >
          {validationError}
        </p>
      ) : null}

      {/* D. Card Footer Strip: Annual Prepayment + Savings Pill */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200/70 bg-[#F8FAFC] px-5 py-3 dark:border-[#223654] dark:bg-[#0E192B]">
        <div className="flex h-7 items-center gap-2">
          <TrendingDown className="size-3.5 shrink-0 text-[#16A36A] dark:text-[#34D399]" />
          <Label
            htmlFor={`${baseId}-prepay-toggle`}
            className="cursor-pointer text-xs font-semibold text-[#1F3A5F] dark:text-slate-200"
          >
            Annual Prepayment
          </Label>
          <Controller
            name={`items.${index}.prepaymentEnabled`}
            control={control}
            render={({ field }) => (
              <Switch
                id={`${baseId}-prepay-toggle`}
                size="sm"
                className="data-checked:bg-[#16A36A] data-unchecked:bg-slate-300 dark:data-unchecked:bg-slate-600"
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => {
                  field.onChange(Boolean(checked));
                  if (checked) {
                    const currentPrepay = item?.annualPrepayment;
                    if (
                      typeof currentPrepay !== "number" ||
                      !Number.isFinite(currentPrepay) ||
                      currentPrepay <= 0
                    ) {
                      setValue(`items.${index}.annualPrepayment`, 50_000, {
                        shouldValidate: true,
                      });
                    }
                  }
                }}
              />
            )}
          />
          {prepaymentEnabled && result && result.interestSaved > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#16A36A]/25 bg-[#EFFAF4] px-2 py-0.5 text-[10.5px] font-semibold text-[#128556] tabular-nums dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
              <Sparkles className="size-2.5 shrink-0" />
              <span>
                Saves {formatINR(result.interestSaved)} &middot;{" "}
                {result.monthsSaved > 0
                  ? `${formatTenureMonths(result.monthsSaved)} early`
                  : "saved"}
              </span>
            </span>
          ) : null}
        </div>

        <div className="flex h-7 items-center">
          {prepaymentEnabled ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Decrease annual prepayment for Loan ${index + 1}`}
                disabled={annualPrepayment <= 0}
                onClick={() =>
                  setValue(
                    `items.${index}.annualPrepayment`,
                    Math.max(0, Math.round(annualPrepayment) - 10_000),
                    { shouldValidate: true }
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#16A36A]/40 hover:bg-[#EFFAF4] hover:text-[#128556] disabled:pointer-events-none disabled:opacity-40 dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200 dark:hover:border-[#22C55E]/50 dark:hover:bg-[#16A36A]/15 dark:hover:text-[#4ADE80]"
              >
                <Minus className="size-3" />
              </button>

              <div className="flex h-7 min-w-[116px] items-center justify-center gap-1 rounded-md border border-slate-200/90 bg-white px-2.5 shadow-xs focus-within:border-[#16A36A] dark:border-[#263D5E] dark:bg-[#16263F]">
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[11px] font-semibold text-slate-400"
                >
                  ₹
                </span>
                <input
                  id={`${baseId}-prepay-amt`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={5000000}
                  step={1}
                  aria-label={`Annual prepayment rupee amount for Loan ${index + 1}`}
                  aria-invalid={Boolean(errors?.annualPrepayment)}
                  className="w-full min-w-[3.75rem] bg-transparent text-center text-xs font-bold text-[#1F3A5F] tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none dark:text-slate-100"
                  {...register(`items.${index}.annualPrepayment`, {
                    setValueAs: parseNumericInput,
                  })}
                />
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[11px] font-medium text-slate-400"
                >
                  /yr
                </span>
              </div>

              <button
                type="button"
                aria-label={`Increase annual prepayment for Loan ${index + 1}`}
                disabled={annualPrepayment >= 5_000_000}
                onClick={() =>
                  setValue(
                    `items.${index}.annualPrepayment`,
                    Math.min(5_000_000, Math.round(annualPrepayment) + 10_000),
                    { shouldValidate: true }
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#16A36A]/40 hover:bg-[#EFFAF4] hover:text-[#128556] disabled:pointer-events-none disabled:opacity-40 dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200 dark:hover:border-[#22C55E]/50 dark:hover:bg-[#16A36A]/15 dark:hover:text-[#4ADE80]"
              >
                <Plus className="size-3" />
              </button>
            </div>
          ) : (
            <span className="text-[11px] font-medium text-slate-400">
              Optional yearly prepayment
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
