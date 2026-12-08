"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
} from "react-hook-form";
import { CheckCircle2, Layers, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "cn";
import { LadderingResults } from "@/components/laddering/laddering-results";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { calculateFDLadder } from "@/lib/finance/laddering-engine";
import type { FDLadderResult } from "@/lib/finance/types";
import { formatINR } from "@/lib/format";
import {
  FREQUENCY_LABELS,
  FREQUENCY_OPTIONS,
  type FrequencyOption,
} from "@/lib/schemas/fd-schema";
import {
  STAGGER_INTERVALS,
  STAGGER_INTERVAL_LABELS,
  buildDefaultRungs,
  createDefaultLadderInput,
  fdLadderSchema,
  getSuggestedIndianFDRate,
  type FDLadderInput,
  type StaggerInterval,
} from "@/lib/schemas/laddering-schema";
import type { SavedPlanRecord } from "@/lib/schemas/saved-plan-schema";

interface FDLadderingPlannerProps {
  initialValues?: FDLadderInput;
  loadedPlanTitle?: string | null;
  onPlanSaved?: (saved: SavedPlanRecord) => void;
}

const RUNG_COUNT_OPTIONS = [2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

function parseNumericInput(value: string): number {
  if (value === "" || value === null || value === undefined) {
    return Number.NaN;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function formatTenureShort(years: number): string {
  if (years === 0.5) return "6 Mos";
  if (years === 1) return "1 Yr";
  return Number.isInteger(years) ? `${years} Yrs` : `${years} Yrs`;
}

export function FDLadderingPlanner({
  initialValues,
  loadedPlanTitle,
  onPlanSaved,
}: FDLadderingPlannerProps) {
  const [calcState, setCalcState] = React.useState<{
    payload: FDLadderInput;
    result: FDLadderResult;
  } | null>(() =>
    initialValues
      ? {
          payload: initialValues,
          result: calculateFDLadder(initialValues),
        }
      : null
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<FDLadderInput>({
    resolver: zodResolver(fdLadderSchema),
    defaultValues: initialValues ?? createDefaultLadderInput(),
    mode: "onTouched",
  });

  const { fields, replace } = useFieldArray({
    control,
    name: "rungs",
  });

  const watchedInvestment = useWatch({ control, name: "totalInvestment" });
  const watchedAllocationMode = useWatch({ control, name: "allocationMode" });
  const watchedInterestType = useWatch({ control, name: "interestType" });
  const watchedReinvest = useWatch({ control, name: "reinvestOnMaturity" });
  const watchedRungs = useWatch({ control, name: "rungs" });

  const hasValidTotal =
    typeof watchedInvestment === "number" &&
    Number.isFinite(watchedInvestment) &&
    watchedInvestment > 0;

  const customTotalEntered =
    watchedRungs?.reduce((sum, r) => {
      const amt = r?.customAmount;
      return typeof amt === "number" && Number.isFinite(amt) && amt > 0
        ? sum + amt
        : sum;
    }, 0) ?? 0;

  function handleRungCountChange(nextCount: number) {
    setCalcState(null);
    setValue("numberOfRungs", nextCount, { shouldValidate: true });
    const interval = getValues("staggerIntervalYears") as StaggerInterval;
    const total = getValues("totalInvestment");
    const currentRungs = getValues("rungs");
    replace(buildDefaultRungs(nextCount, interval, total, currentRungs));
  }

  function handleIntervalChange(nextInterval: StaggerInterval) {
    setCalcState(null);
    setValue("staggerIntervalYears", nextInterval, { shouldValidate: true });
    const count = getValues("numberOfRungs");
    const currentRungs = getValues("rungs");
    const updatedRungs = currentRungs.slice(0, count).map((rung, idx) => {
      const tenureYears = Number(((idx + 1) * nextInterval).toFixed(2));
      return {
        ...rung,
        rungNumber: idx + 1,
        tenureYears,
        annualRate: getSuggestedIndianFDRate(tenureYears),
      };
    });
    replace(updatedRungs);
  }

  function handleAutoSplitCustomAmounts() {
    setCalcState(null);
    const count = getValues("numberOfRungs");
    const interval = getValues("staggerIntervalYears") as StaggerInterval;
    const total = getValues("totalInvestment");
    const currentRungs = getValues("rungs");
    const defaults = buildDefaultRungs(count, interval, total);
    replace(
      defaults.map((def, idx) => ({
        ...def,
        annualRate: currentRungs[idx]?.annualRate ?? def.annualRate,
      }))
    );
  }

  function handleReset() {
    setCalcState(null);
    reset(createDefaultLadderInput());
  }

  function onValidSubmit(values: FDLadderInput) {
    setCalcState({
      payload: values,
      result: calculateFDLadder(values),
    });
  }

  function onInvalidSubmit() {
    setCalcState(null);
  }

  const rungsArrayError =
    typeof errors.rungs?.message === "string"
      ? errors.rungs.message
      : typeof errors.rungs?.root?.message === "string"
        ? errors.rungs.root.message
        : undefined;

  return (
    <div className="space-y-8">
      {loadedPlanTitle ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-accent-growth/30 bg-accent-growth/10 px-4 py-2.5 text-sm text-accent-growth"
        >
          <CheckCircle2 className="size-4 shrink-0" />
          <span>
            Loaded: <strong className="font-semibold">{loadedPlanTitle}</strong>
          </span>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onValidSubmit, onInvalidSubmit)}
        className="space-y-6"
        noValidate
      >
        <Card className="border border-border bg-card shadow-xs ring-0">
          <CardHeader className="border-b border-border/70 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Layers className="size-4" />
                </span>
                <div>
                  <CardTitle className="text-lg font-semibold text-foreground">
                    FD Laddering Configuration
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    Split a lump sum across staggered tenures for periodic liquidity
                  </CardDescription>
                </div>
              </div>
              <Badge
                variant="secondary"
                className="bg-primary/10 text-primary font-medium"
              >
                {fields.length} Rungs
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 pt-5 pb-6">
            {/* Core Inputs Grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {/* Total Investment Amount */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Label
                    htmlFor="ladder-total-investment"
                    className="text-sm font-medium text-foreground"
                  >
                    Total Investment Amount (₹)
                  </Label>
                  {hasValidTotal ? (
                    <span className="text-xs font-semibold text-accent-growth tabular-nums">
                      {formatINR(watchedInvestment)}
                    </span>
                  ) : null}
                </div>
                <div className="relative">
                  <span
                    className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-medium text-muted-foreground"
                    aria-hidden="true"
                  >
                    ₹
                  </span>
                  <Input
                    id="ladder-total-investment"
                    type="number"
                    inputMode="decimal"
                    step="any"
                    min={1000}
                    placeholder="500000"
                    aria-invalid={Boolean(errors.totalInvestment)}
                    className="h-10 pl-7 tabular-nums"
                    {...register("totalInvestment", {
                      setValueAs: parseNumericInput,
                    })}
                  />
                </div>
                {errors.totalInvestment?.message ? (
                  <p className="text-xs font-medium text-destructive" role="alert">
                    {errors.totalInvestment.message}
                  </p>
                ) : null}
              </div>

              {/* Number of Ladder Rungs */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="ladder-rungs-count"
                  className="text-sm font-medium text-foreground"
                >
                  Number of Ladder Rungs
                </Label>
                <Controller
                  name="numberOfRungs"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(val) => {
                        if (val) handleRungCountChange(Number(val));
                      }}
                    >
                      <SelectTrigger
                        id="ladder-rungs-count"
                        className="w-full bg-card data-[size=default]:h-10"
                      >
                        <SelectValue>{field.value} Rungs</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {RUNG_COUNT_OPTIONS.map((count) => (
                          <SelectItem key={count} value={String(count)}>
                            {count} Rungs
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Maturity Spacing */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="ladder-spacing"
                  className="text-sm font-medium text-foreground"
                >
                  Maturity Spacing
                </Label>
                <Controller
                  name="staggerIntervalYears"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={String(field.value)}
                      onValueChange={(val) => {
                        if (val) {
                          handleIntervalChange(Number(val) as StaggerInterval);
                        }
                      }}
                    >
                      <SelectTrigger
                        id="ladder-spacing"
                        className="w-full bg-card data-[size=default]:h-10"
                      >
                        <SelectValue>
                          {STAGGER_INTERVAL_LABELS[String(field.value)] ??
                            `Every ${field.value} Years`}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {STAGGER_INTERVALS.map((interval) => (
                          <SelectItem key={interval} value={String(interval)}>
                            {STAGGER_INTERVAL_LABELS[String(interval)]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Allocation Mode */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-foreground">
                  Capital Allocation
                </Label>
                <Controller
                  name="allocationMode"
                  control={control}
                  render={({ field }) => (
                    <div
                      role="radiogroup"
                      aria-label="Capital allocation mode"
                      className="grid grid-cols-2 gap-2"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={field.value === "equal"}
                        onClick={() => {
                          setCalcState(null);
                          field.onChange("equal");
                        }}
                        className={cn(
                          "h-10 rounded-lg border px-3 text-sm font-medium transition-colors",
                          field.value === "equal"
                            ? "border-primary bg-primary/8 text-primary"
                            : "border-border bg-card text-foreground hover:bg-muted/60"
                        )}
                      >
                        Equal Split
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={field.value === "custom"}
                        onClick={() => {
                          setCalcState(null);
                          field.onChange("custom");
                        }}
                        className={cn(
                          "h-10 rounded-lg border px-3 text-sm font-medium transition-colors",
                          field.value === "custom"
                            ? "border-primary bg-primary/8 text-primary"
                            : "border-border bg-card text-foreground hover:bg-muted/60"
                        )}
                      >
                        Custom Amounts
                      </button>
                    </div>
                  )}
                />
              </div>

              {/* Interest Type */}
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-foreground">
                  Interest Type
                </Label>
                <Controller
                  name="interestType"
                  control={control}
                  render={({ field }) => (
                    <div
                      role="radiogroup"
                      aria-label="Ladder interest type"
                      className="grid grid-cols-2 gap-2"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={field.value === "cumulative"}
                        onClick={() => {
                          setCalcState(null);
                          field.onChange("cumulative");
                        }}
                        className={cn(
                          "h-10 rounded-lg border px-3 text-sm font-medium transition-colors",
                          field.value === "cumulative"
                            ? "border-primary bg-primary/8 text-primary"
                            : "border-border bg-card text-foreground hover:bg-muted/60"
                        )}
                      >
                        Cumulative
                      </button>
                      <button
                        type="button"
                        role="radio"
                        aria-checked={field.value === "non-cumulative"}
                        onClick={() => {
                          setCalcState(null);
                          field.onChange("non-cumulative");
                        }}
                        className={cn(
                          "h-10 rounded-lg border px-3 text-sm font-medium transition-colors",
                          field.value === "non-cumulative"
                            ? "border-primary bg-primary/8 text-primary"
                            : "border-border bg-card text-foreground hover:bg-muted/60"
                        )}
                      >
                        Non-cumulative
                      </button>
                    </div>
                  )}
                />
              </div>

              {/* Compounding / Payout Frequency */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="ladder-frequency"
                  className="text-sm font-medium text-foreground"
                >
                  {watchedInterestType === "cumulative"
                    ? "Compounding Frequency"
                    : "Interest Payout Frequency"}
                </Label>
                <Controller
                  name="compoundingFrequency"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        if (val) {
                          setCalcState(null);
                          field.onChange(val as FrequencyOption);
                        }
                      }}
                    >
                      <SelectTrigger
                        id="ladder-frequency"
                        className="w-full bg-card data-[size=default]:h-10"
                      >
                        <SelectValue>
                          {FREQUENCY_LABELS[field.value]}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {FREQUENCY_OPTIONS.map((freq) => (
                          <SelectItem key={freq} value={freq}>
                            {FREQUENCY_LABELS[freq]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            {/* Strategy Toggle */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">
                Maturity Strategy
              </Label>
              <Controller
                name="reinvestOnMaturity"
                control={control}
                render={({ field }) => (
                  <div
                    role="radiogroup"
                    aria-label="Maturity strategy"
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={!field.value}
                      onClick={() => {
                        setCalcState(null);
                        field.onChange(false);
                      }}
                      className={cn(
                        "flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors",
                        !field.value
                          ? "border-primary bg-primary/8 text-primary"
                          : "border-border bg-card text-foreground hover:bg-muted/60"
                      )}
                    >
                      <span className="text-sm font-semibold">
                        Cash Out on Maturity (Regular Liquidity)
                      </span>
                      <span className="mt-0.5 text-xs text-muted-foreground">
                        Each FD rung pays out to cash when it matures for periodic access.
                      </span>
                    </button>

                    <button
                      type="button"
                      role="radio"
                      aria-checked={field.value}
                      onClick={() => {
                        setCalcState(null);
                        field.onChange(true);
                      }}
                      className={cn(
                        "flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors",
                        field.value
                          ? "border-primary bg-primary/8 text-primary"
                          : "border-border bg-card text-foreground hover:bg-muted/60"
                      )}
                    >
                      <span className="flex items-center gap-1.5 text-sm font-semibold">
                        <Sparkles className="size-3.5 text-accent-growth" />
                        <span>
                          Auto-Reinvest Until Final Maturity (Higher Growth)
                        </span>
                      </span>
                      <span className="mt-0.5 text-xs text-muted-foreground">
                        Matured rungs renew at the longest rung&apos;s rate until the final horizon.
                      </span>
                    </button>
                  </div>
                )}
              />
            </div>

            {/* Editable Rung Rates & Allocation Mini-Grid */}
            <div className="space-y-3 rounded-xl border border-border bg-background/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    Rung Rates &amp; Allocation
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {watchedReinvest
                      ? "Reinvestment rate defaults to your longest rung's rate."
                      : "Customize Indian bank FD slab rates per rung tenure."}
                  </p>
                </div>

                {watchedAllocationMode === "custom" ? (
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground tabular-nums">
                      Allocated:{" "}
                      <strong className="text-foreground">
                        {formatINR(customTotalEntered)}
                      </strong>
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAutoSplitCustomAmounts}
                      className="h-8 text-xs"
                    >
                      Auto-split Equally
                    </Button>
                  </div>
                ) : null}
              </div>

              {rungsArrayError ? (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {rungsArrayError}
                </p>
              ) : null}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {fields.map((field, index) => {
                  const rungData = watchedRungs?.[index];
                  const tenureYears = rungData?.tenureYears ?? index + 1;
                  const rateError = errors.rungs?.[index]?.annualRate?.message;
                  const amountError =
                    errors.rungs?.[index]?.customAmount?.message;

                  return (
                    <div
                      key={field.id}
                      className="space-y-2.5 rounded-lg border border-border bg-card p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Badge className="bg-primary text-primary-foreground text-[11px] font-semibold">
                          Rung #{index + 1}
                        </Badge>
                        <span className="text-xs font-medium text-muted-foreground tabular-nums">
                          {formatTenureShort(tenureYears)}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <Label
                          htmlFor={`rung-rate-${index}`}
                          className="text-xs font-medium text-muted-foreground"
                        >
                          Rate (% p.a.)
                        </Label>
                        <Input
                          id={`rung-rate-${index}`}
                          type="number"
                          inputMode="decimal"
                          step="0.05"
                          min={0.01}
                          max={50}
                          aria-invalid={Boolean(rateError)}
                          className="h-9 text-sm tabular-nums"
                          {...register(`rungs.${index}.annualRate`, {
                            setValueAs: parseNumericInput,
                          })}
                        />
                        {rateError ? (
                          <p
                            className="text-[11px] font-medium text-destructive"
                            role="alert"
                          >
                            {rateError}
                          </p>
                        ) : null}
                      </div>

                      {watchedAllocationMode === "custom" ? (
                        <div className="space-y-1">
                          <Label
                            htmlFor={`rung-amount-${index}`}
                            className="text-xs font-medium text-muted-foreground"
                          >
                            Amount (₹)
                          </Label>
                          <Input
                            id={`rung-amount-${index}`}
                            type="number"
                            inputMode="decimal"
                            step="any"
                            min={100}
                            aria-invalid={Boolean(amountError)}
                            className="h-9 text-sm tabular-nums"
                            {...register(`rungs.${index}.customAmount`, {
                              setValueAs: parseNumericInput,
                            })}
                          />
                          {amountError ? (
                            <p
                              className="text-[11px] font-medium text-destructive"
                              role="alert"
                            >
                              {amountError}
                            </p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col gap-3 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                className="h-10 w-fit gap-1.5 font-medium text-muted-foreground hover:text-foreground"
              >
                <RotateCcw className="size-4" />
                <span>Reset</span>
              </Button>

              <Button type="submit" className="h-10 gap-2 px-5 font-semibold">
                <Layers className="size-4" />
                <span>Calculate Ladder Plan</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>

      {calcState ? (
        <LadderingResults
          result={calcState.result}
          submittedPayload={calcState.payload}
          onPlanSaved={onPlanSaved}
        />
      ) : null}
    </div>
  );
}
