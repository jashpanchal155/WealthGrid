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
import { Award, Trash2 } from "lucide-react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { VerticalSlider } from "@/components/sip/vertical-slider";
import type { CompoundingFrequency } from "@/lib/finance/fd";
import { formatCompactINR, formatINR } from "@/lib/format";
import type {
  FdFormItem,
  FdPortfolioFormValues,
} from "@/lib/schemas/fd-plan-schema";

interface FdFundCardProps {
  index: number;
  control: Control<FdPortfolioFormValues>;
  register: UseFormRegister<FdPortfolioFormValues>;
  setValue: UseFormSetValue<FdPortfolioFormValues>;
  errors?: FieldErrors<FdFormItem>;
  seniorBonusInterest?: number;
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

const COMPOUNDING_OPTIONS: ReadonlyArray<{
  value: CompoundingFrequency;
  label: string;
}> = [
  { value: "quarterly", label: "Quarterly" },
  { value: "monthly", label: "Monthly" },
  { value: "half-yearly", label: "Half-Yr" },
  { value: "yearly", label: "Yearly" },
];

const NUMBER_INPUT_CLASS =
  "w-full min-w-0 bg-transparent text-center text-sm font-bold text-[#1F3A5F] tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none dark:text-slate-100";

const INPUT_PILL_CLASS =
  "flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200/90 bg-white px-2 py-1.5 text-sm font-bold text-[#1F3A5F] shadow-xs tabular-nums focus-within:border-[#16A36A] focus-within:ring-2 focus-within:ring-[#16A36A]/20 dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-100";

export function FdFundCard({
  index,
  control,
  register,
  setValue,
  errors,
  seniorBonusInterest = 0,
  canRemove,
  onRemove,
  className,
}: FdFundCardProps) {
  const item = useWatch({
    control,
    name: `items.${index}`,
  });

  const principalValue =
    typeof item?.principal === "number" && Number.isFinite(item.principal)
      ? item.principal
      : 500_000;
  const rateValue =
    typeof item?.interestRate === "number" && Number.isFinite(item.interestRate)
      ? item.interestRate
      : 7.5;
  const tenureValue =
    typeof item?.tenureYears === "number" && Number.isFinite(item.tenureYears)
      ? item.tenureYears
      : 5;
  const isSeniorCitizen = Boolean(item?.isSeniorCitizen);

  const baseId = `fd-${index}`;

  const validationError =
    errors?.name?.message ??
    errors?.principal?.message ??
    errors?.interestRate?.message ??
    errors?.tenureYears?.message ??
    errors?.compounding?.message;

  return (
    <section
      aria-label={`FD ${index + 1} settings`}
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.10)] dark:border-[#223654] dark:bg-[#111E33]",
        className
      )}
    >
      {/* A. Deep Navy Header Bar (#284B7B) */}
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
          placeholder={`FD ${index + 1} (e.g., SBI 5-Yr Tax Saver)`}
          aria-label={`Deposit name for FD ${index + 1}`}
          aria-invalid={Boolean(errors?.name)}
          className="min-w-0 flex-1 rounded-lg border border-white/80 bg-white px-3 py-1.5 text-sm font-semibold text-[#1F3A5F] outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/20 dark:border-[#284366] dark:bg-[#16263F] dark:text-slate-100 dark:placeholder:text-slate-400"
          {...register(`items.${index}.name`)}
        />

        <button
          type="button"
          disabled={!canRemove}
          onClick={onRemove}
          aria-label={`Remove FD ${index + 1}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white disabled:pointer-events-none disabled:opacity-40"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      {/* B. 3 Equal Vertical Controller Columns Side-by-Side */}
      <div className="grid flex-1 grid-cols-1 gap-3.5 p-5 sm:grid-cols-3">
        {/* Column 1 — Deposit Amount (₹) */}
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#1F3A5F]/15 bg-gradient-to-b from-[#EFF5FC]/80 to-white p-3.5 transition-all duration-200 hover:border-[#1F3A5F]/35 hover:shadow-sm dark:border-[#263D5E] dark:from-[#16263F] dark:to-[#111E33] dark:hover:border-[#4F83BA]/60">
          <label
            htmlFor={`${baseId}-principal`}
            className="flex items-center justify-center gap-1.5 whitespace-nowrap text-center text-[10.5px] font-bold uppercase tracking-wide text-slate-600 xl:text-[11px] dark:text-slate-300"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]"
            />
            <span>Deposit Amount</span>
          </label>

          <div className={INPUT_PILL_CLASS}>
            <span
              aria-hidden="true"
              className="shrink-0 text-xs font-semibold text-slate-400"
            >
              ₹
            </span>
            <input
              id={`${baseId}-principal`}
              type="number"
              inputMode="numeric"
              min={5000}
              max={50000000}
              step={5000}
              aria-invalid={Boolean(errors?.principal)}
              className={NUMBER_INPUT_CLASS}
              {...register(`items.${index}.principal`, {
                setValueAs: parseNumericInput,
              })}
            />
          </div>

          <VerticalSlider
            id={`${baseId}-principal-slider`}
            value={principalValue}
            min={5000}
            max={5000000}
            step={5000}
            onChange={(val) =>
              setValue(`items.${index}.principal`, val, {
                shouldValidate: true,
              })
            }
            ariaLabel={`Deposit amount for FD ${index + 1}`}
            ariaValueText={formatINR(principalValue)}
            trackFillClassName="bg-gradient-to-t from-[#1F3A5F] to-[#3B6998] dark:from-[#3B6998] dark:to-[#6FA1D4]"
            thumbClassName="border-[#1F3A5F] dark:border-[#4F83BA]"
          />

          <span className="text-[10px] font-medium text-slate-400 tabular-nums">
            ₹5K – ₹50L
          </span>
        </div>

        {/* Column 2 — Interest Rate (%) */}
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#16A36A]/20 bg-gradient-to-b from-[#ECFDF5]/80 to-white p-3.5 transition-all duration-200 hover:border-[#16A36A]/45 hover:shadow-sm dark:border-[#16A36A]/30 dark:from-[#0F2724] dark:to-[#111E33] dark:hover:border-[#22C55E]/55">
          <label
            htmlFor={`${baseId}-rate`}
            className="flex items-center justify-center gap-1.5 whitespace-nowrap text-center text-[10.5px] font-bold uppercase tracking-wide text-slate-600 xl:text-[11px] dark:text-slate-300"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]"
            />
            <span>Interest Rate</span>
          </label>

          <div className={INPUT_PILL_CLASS}>
            <input
              id={`${baseId}-rate`}
              type="number"
              inputMode="decimal"
              min={0}
              max={15}
              step={0.05}
              aria-invalid={Boolean(errors?.interestRate)}
              className={NUMBER_INPUT_CLASS}
              {...register(`items.${index}.interestRate`, {
                setValueAs: parseNumericInput,
              })}
            />
            <span
              aria-hidden="true"
              className="shrink-0 text-xs font-semibold text-[#16A36A] dark:text-[#34D399]"
            >
              %
            </span>
          </div>

          <VerticalSlider
            id={`${baseId}-rate-slider`}
            value={rateValue}
            min={1}
            max={15}
            step={0.05}
            onChange={(val) =>
              setValue(`items.${index}.interestRate`, val, {
                shouldValidate: true,
              })
            }
            ariaLabel={`Interest rate for FD ${index + 1}`}
            ariaValueText={`${rateValue}%`}
            trackFillClassName="bg-gradient-to-t from-[#128556] to-[#22C55E]"
            thumbClassName="border-[#16A36A] dark:border-[#22C55E]"
          />

          <span className="text-[10px] font-medium text-slate-400 tabular-nums">
            1% – 15%
          </span>
        </div>

        {/* Column 3 — Time Period (Yrs) */}
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#0F766E]/18 bg-gradient-to-b from-[#EEF8F8]/80 to-white p-3.5 transition-all duration-200 hover:border-[#0F766E]/40 hover:shadow-sm dark:border-[#14B8A6]/25 dark:from-[#11262D] dark:to-[#111E33] dark:hover:border-[#2DD4BF]/50">
          <label
            htmlFor={`${baseId}-tenure`}
            className="flex items-center justify-center gap-1.5 whitespace-nowrap text-center text-[10.5px] font-bold uppercase tracking-wide text-slate-600 xl:text-[11px] dark:text-slate-300"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-[#0F766E] dark:bg-[#2DD4BF]"
            />
            <span>Time Period</span>
          </label>

          <div className={INPUT_PILL_CLASS}>
            <input
              id={`${baseId}-tenure`}
              type="number"
              inputMode="decimal"
              min={0.25}
              max={20}
              step="any"
              aria-invalid={Boolean(errors?.tenureYears)}
              className={NUMBER_INPUT_CLASS}
              {...register(`items.${index}.tenureYears`, {
                setValueAs: parseNumericInput,
              })}
            />
            <span
              aria-hidden="true"
              className="shrink-0 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]"
            >
              Yrs
            </span>
          </div>

          <VerticalSlider
            id={`${baseId}-tenure-slider`}
            value={tenureValue}
            min={1}
            max={20}
            step={1}
            onChange={(val) =>
              setValue(`items.${index}.tenureYears`, Math.round(val), {
                shouldValidate: true,
              })
            }
            ariaLabel={`Time period in years for FD ${index + 1}`}
            ariaValueText={`${tenureValue} years`}
            trackFillClassName="bg-gradient-to-t from-[#1F3A5F] to-[#14B8A6] dark:from-[#2B7A8C] dark:to-[#2DD4BF]"
            thumbClassName="border-[#0F766E] dark:border-[#2DD4BF]"
          />

          <span className="text-[10px] font-medium text-slate-400 tabular-nums">
            1 – 20 Yrs
          </span>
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

      {/* C. Slim Footer Strip: Senior Citizen (+0.5%) & Compounding Frequency */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 bg-[#F8FAFC] px-5 py-3 dark:border-[#223654] dark:bg-[#0E192B]">
        <div className="flex flex-wrap items-center gap-2">
          <Award className="size-3.5 shrink-0 text-[#16A36A] dark:text-[#34D399]" />
          <Label
            htmlFor={`${baseId}-senior-toggle`}
            className="cursor-pointer text-xs font-semibold text-[#1F3A5F] dark:text-slate-200"
          >
            Senior Citizen (+0.5%)
          </Label>
          <Controller
            name={`items.${index}.isSeniorCitizen`}
            control={control}
            render={({ field }) => (
              <Switch
                id={`${baseId}-senior-toggle`}
                size="sm"
                className="data-checked:bg-[#16A36A] data-unchecked:bg-slate-300 dark:data-unchecked:bg-slate-600"
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => field.onChange(Boolean(checked))}
              />
            )}
          />
          {isSeniorCitizen && seniorBonusInterest > 0 ? (
            <span className="inline-flex items-center rounded-full bg-[#EFFAF4] px-2 py-0.5 text-[10.5px] font-bold text-[#128556] tabular-nums dark:border dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
              +{formatCompactINR(seniorBonusInterest)} extra
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor={`${baseId}-compounding`}
            className="text-[11px] font-semibold text-slate-500 dark:text-slate-400"
          >
            Compounding
          </label>
          <select
            id={`${baseId}-compounding`}
            aria-label={`Compounding frequency for FD ${index + 1}`}
            className="h-7 rounded-md border border-slate-200/90 bg-white px-2 text-xs font-semibold text-[#1F3A5F] shadow-2xs outline-none transition-colors focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/20 dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-100"
            {...register(`items.${index}.compounding`)}
          >
            {COMPOUNDING_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
