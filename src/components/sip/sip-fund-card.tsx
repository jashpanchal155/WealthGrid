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
import { Minus, Plus, Trash2, TrendingUp } from "lucide-react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { VerticalSlider } from "@/components/sip/vertical-slider";
import { formatINR } from "@/lib/format";
import type {
  SipFormItem,
  SipPortfolioFormValues,
} from "@/lib/schemas/sip-schema";

interface SipFundCardProps {
  index: number;
  control: Control<SipPortfolioFormValues>;
  register: UseFormRegister<SipPortfolioFormValues>;
  setValue: UseFormSetValue<SipPortfolioFormValues>;
  errors?: FieldErrors<SipFormItem>;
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

const NUMBER_INPUT_CLASS =
  "w-full min-w-0 bg-transparent text-center text-sm font-bold text-[#1F3A5F] tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none dark:text-slate-100";

const INPUT_PILL_CLASS =
  "flex w-full items-center justify-center gap-1 rounded-lg border border-slate-200/90 bg-white px-2 py-1.5 text-sm font-bold text-[#1F3A5F] shadow-xs tabular-nums focus-within:border-[#16A36A] focus-within:ring-2 focus-within:ring-[#16A36A]/20 dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-100";

export function SipFundCard({
  index,
  control,
  register,
  setValue,
  errors,
  canRemove,
  onRemove,
  className,
}: SipFundCardProps) {
  const item = useWatch({
    control,
    name: `items.${index}`,
  });

  const monthlyValue =
    typeof item?.monthlyInvestment === "number" &&
    Number.isFinite(item.monthlyInvestment)
      ? item.monthlyInvestment
      : 5000;
  const returnValue =
    typeof item?.expectedAnnualReturn === "number" &&
    Number.isFinite(item.expectedAnnualReturn)
      ? item.expectedAnnualReturn
      : 12;
  const tenureValue =
    typeof item?.tenureYears === "number" && Number.isFinite(item.tenureYears)
      ? item.tenureYears
      : 10;
  const stepUpEnabled = Boolean(item?.stepUpEnabled);
  const stepUpValue =
    typeof item?.stepUpAmount === "number" && Number.isFinite(item.stepUpAmount)
      ? item.stepUpAmount
      : 0;

  const baseId = `sip-${index}`;

  const validationError =
    errors?.name?.message ??
    errors?.monthlyInvestment?.message ??
    errors?.expectedAnnualReturn?.message ??
    errors?.tenureYears?.message ??
    errors?.stepUpAmount?.message;

  return (
    <section
      aria-label={`SIP ${index + 1} settings`}
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_6px_24px_-10px_rgba(31,58,95,0.10)] dark:border-[#223654] dark:bg-[#111E33]",
        className
      )}
    >
      {/* A. Slightly Lightened Deep Navy Top Bar (#284B7B) */}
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
          placeholder={`SIP ${index + 1} (e.g., Nifty 50 Index)`}
          aria-label={`Fund name for SIP ${index + 1}`}
          aria-invalid={Boolean(errors?.name)}
          className="min-w-0 flex-1 rounded-lg border border-white/80 bg-white px-3 py-1.5 text-sm font-semibold text-[#1F3A5F] outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-[#16A36A] focus:ring-2 focus:ring-[#16A36A]/20 dark:border-[#284366] dark:bg-[#16263F] dark:text-slate-100 dark:placeholder:text-slate-400"
          {...register(`items.${index}.name`)}
        />

        <button
          type="button"
          disabled={!canRemove}
          onClick={onRemove}
          aria-label={`Remove SIP ${index + 1}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white disabled:pointer-events-none disabled:opacity-40"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      {/* B. 3 Equal Vertical Controller Columns Side-by-Side */}
      <div className="grid flex-1 grid-cols-1 gap-3.5 p-5 sm:grid-cols-3">
        {/* Column 1 — Monthly SIP (₹) */}
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#1F3A5F]/15 bg-gradient-to-b from-[#EFF5FC]/80 to-white p-3.5 transition-all duration-200 hover:border-[#1F3A5F]/35 hover:shadow-sm dark:border-[#263D5E] dark:from-[#16263F] dark:to-[#111E33] dark:hover:border-[#4F83BA]/60">
          <label
            htmlFor={`${baseId}-monthly`}
            className="flex items-center justify-center gap-1.5 whitespace-nowrap text-center text-[10.5px] font-bold uppercase tracking-wide text-slate-600 xl:text-[11px] dark:text-slate-300"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-[#1F3A5F] dark:bg-[#4F83BA]"
            />
            <span>Monthly SIP</span>
          </label>

          <div className={INPUT_PILL_CLASS}>
            <span
              aria-hidden="true"
              className="shrink-0 text-xs font-semibold text-slate-400"
            >
              ₹
            </span>
            <input
              id={`${baseId}-monthly`}
              type="number"
              inputMode="numeric"
              min={500}
              max={5000000}
              step={500}
              aria-invalid={Boolean(errors?.monthlyInvestment)}
              className={NUMBER_INPUT_CLASS}
              {...register(`items.${index}.monthlyInvestment`, {
                setValueAs: parseNumericInput,
              })}
            />
          </div>

          <VerticalSlider
            id={`${baseId}-monthly-slider`}
            value={monthlyValue}
            min={500}
            max={500000}
            step={500}
            onChange={(val) =>
              setValue(`items.${index}.monthlyInvestment`, val, {
                shouldValidate: true,
              })
            }
            ariaLabel={`Monthly SIP amount for SIP ${index + 1}`}
            ariaValueText={formatINR(monthlyValue)}
            trackFillClassName="bg-gradient-to-t from-[#1F3A5F] to-[#3B6998] dark:from-[#3B6998] dark:to-[#6FA1D4]"
            thumbClassName="border-[#1F3A5F] dark:border-[#4F83BA]"
          />

          <span className="text-[10px] font-medium text-slate-400 tabular-nums">
            ₹500 – ₹5L
          </span>
        </div>

        {/* Column 2 — Expected Return (%) */}
        <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#16A36A]/20 bg-gradient-to-b from-[#ECFDF5]/80 to-white p-3.5 transition-all duration-200 hover:border-[#16A36A]/45 hover:shadow-sm dark:border-[#16A36A]/30 dark:from-[#0F2724] dark:to-[#111E33] dark:hover:border-[#22C55E]/55">
          <label
            htmlFor={`${baseId}-return`}
            className="flex items-center justify-center gap-1.5 whitespace-nowrap text-center text-[10.5px] font-bold uppercase tracking-wide text-slate-600 xl:text-[11px] dark:text-slate-300"
          >
            <span
              aria-hidden="true"
              className="size-1.5 shrink-0 rounded-full bg-[#16A36A] dark:bg-[#22C55E]"
            />
            <span>Expected Return</span>
          </label>

          <div className={INPUT_PILL_CLASS}>
            <input
              id={`${baseId}-return`}
              type="number"
              inputMode="decimal"
              min={1}
              max={30}
              step={0.5}
              aria-invalid={Boolean(errors?.expectedAnnualReturn)}
              className={NUMBER_INPUT_CLASS}
              {...register(`items.${index}.expectedAnnualReturn`, {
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
            id={`${baseId}-return-slider`}
            value={returnValue}
            min={1}
            max={30}
            step={0.5}
            onChange={(val) =>
              setValue(`items.${index}.expectedAnnualReturn`, val, {
                shouldValidate: true,
              })
            }
            ariaLabel={`Expected annual return for SIP ${index + 1}`}
            ariaValueText={`${returnValue}%`}
            trackFillClassName="bg-gradient-to-t from-[#128556] to-[#22C55E]"
            thumbClassName="border-[#16A36A] dark:border-[#22C55E]"
          />

          <span className="text-[10px] font-medium text-slate-400 tabular-nums">
            1% – 30%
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
              inputMode="numeric"
              min={1}
              max={40}
              step={1}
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
            max={40}
            step={1}
            onChange={(val) =>
              setValue(`items.${index}.tenureYears`, Math.round(val), {
                shouldValidate: true,
              })
            }
            ariaLabel={`Time period in years for SIP ${index + 1}`}
            ariaValueText={`${tenureValue} years`}
            trackFillClassName="bg-gradient-to-t from-[#1F3A5F] to-[#14B8A6] dark:from-[#2B7A8C] dark:to-[#2DD4BF]"
            thumbClassName="border-[#0F766E] dark:border-[#2DD4BF]"
          />

          <span className="text-[10px] font-medium text-slate-400 tabular-nums">
            1 – 40 Yrs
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

      {/* C. Slim Step-Up Footer Strip Inside the SIP Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 bg-[#F8FAFC] px-5 py-3 dark:border-[#223654] dark:bg-[#0E192B]">
        <div className="flex h-7 items-center gap-2.5">
          <TrendingUp className="size-3.5 shrink-0 text-[#16A36A] dark:text-[#34D399]" />
          <Label
            htmlFor={`${baseId}-stepup-toggle`}
            className="cursor-pointer text-xs font-semibold text-[#1F3A5F] dark:text-slate-200"
          >
            Annual Step-Up
          </Label>
          <Controller
            name={`items.${index}.stepUpEnabled`}
            control={control}
            render={({ field }) => (
              <Switch
                id={`${baseId}-stepup-toggle`}
                size="sm"
                className="data-checked:bg-[#16A36A] data-unchecked:bg-slate-300 dark:data-unchecked:bg-slate-600"
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => {
                  field.onChange(Boolean(checked));
                  if (checked) {
                    const currentStep = item?.stepUpAmount;
                    if (
                      typeof currentStep !== "number" ||
                      !Number.isFinite(currentStep) ||
                      currentStep <= 0
                    ) {
                      setValue(`items.${index}.stepUpAmount`, 500, {
                        shouldValidate: true,
                      });
                    }
                  }
                }}
              />
            )}
          />
        </div>

        <div className="flex h-7 items-center">
          {stepUpEnabled ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label={`Decrease annual step-up for SIP ${index + 1}`}
                disabled={stepUpValue <= 0}
                onClick={() =>
                  setValue(
                    `items.${index}.stepUpAmount`,
                    Math.max(0, Math.round(stepUpValue) - 500),
                    { shouldValidate: true }
                  )
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:border-[#16A36A]/40 hover:bg-[#EFFAF4] hover:text-[#128556] disabled:pointer-events-none disabled:opacity-40 dark:border-[#263D5E] dark:bg-[#16263F] dark:text-slate-200 dark:hover:border-[#22C55E]/50 dark:hover:bg-[#16A36A]/15 dark:hover:text-[#4ADE80]"
              >
                <Minus className="size-3" />
              </button>

              <div className="flex h-7 min-w-[110px] items-center justify-center gap-1 rounded-md border border-slate-200/90 bg-white px-2.5 shadow-xs focus-within:border-[#16A36A] dark:border-[#263D5E] dark:bg-[#16263F]">
                <span
                  aria-hidden="true"
                  className="shrink-0 text-[11px] font-semibold text-slate-400"
                >
                  ₹
                </span>
                <input
                  id={`${baseId}-stepup-amt`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100000}
                  step={1}
                  aria-label={`Annual step-up rupee amount for SIP ${index + 1}`}
                  aria-invalid={Boolean(errors?.stepUpAmount)}
                  className="w-full min-w-[3.25rem] bg-transparent text-center text-xs font-bold text-[#1F3A5F] tabular-nums outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none dark:text-slate-100"
                  {...register(`items.${index}.stepUpAmount`, {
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
                aria-label={`Increase annual step-up for SIP ${index + 1}`}
                disabled={stepUpValue >= 100000}
                onClick={() =>
                  setValue(
                    `items.${index}.stepUpAmount`,
                    Math.min(100000, Math.round(stepUpValue) + 500),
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
              Optional yearly raise
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
