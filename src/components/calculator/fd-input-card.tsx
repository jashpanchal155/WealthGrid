"use client";

import * as React from "react";
import {
  Controller,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { Info, Trash2 } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatINR } from "@/lib/format";
import {
  DURATION_UNITS,
  DURATION_UNIT_LABELS,
  FREQUENCY_LABELS,
  FREQUENCY_OPTIONS,
  type DurationUnit,
  type FDEntryInput,
  type FrequencyOption,
  type IndependentFDFormValues,
} from "@/lib/schemas/fd-schema";

interface FDInputCardProps {
  index: number;
  control: Control<IndependentFDFormValues>;
  register: UseFormRegister<IndependentFDFormValues>;
  errors?: FieldErrors<FDEntryInput>;
  canRemove: boolean;
  onRemove: () => void;
}

function parseNumericInput(value: string): number {
  if (value === "" || value === null || value === undefined) {
    return Number.NaN;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function FieldErrorMessage({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="text-xs font-medium text-destructive" role="alert">
      {message}
    </p>
  );
}

export function FDInputCard({
  index,
  control,
  register,
  errors,
  canRemove,
  onRemove,
}: FDInputCardProps) {
  const entry = useWatch({
    control,
    name: `fds.${index}`,
  });

  const namePreview = entry?.name?.trim();
  const principalValue = entry?.principal;
  const interestType = entry?.interestType ?? "cumulative";
  const hasValidPrincipalPreview =
    typeof principalValue === "number" &&
    Number.isFinite(principalValue) &&
    principalValue > 0;

  const baseId = `fd-${index}`;

  return (
    <Card className="border border-border bg-card shadow-xs ring-0">
      <CardHeader className="flex flex-row items-center justify-between gap-3 border-b border-border/70 pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Badge className="bg-primary text-primary-foreground font-semibold">
            FD #{index + 1}
          </Badge>
          <span className="truncate text-sm font-medium text-muted-foreground">
            {namePreview || "Fixed Deposit"}
          </span>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!canRemove}
          onClick={onRemove}
          aria-label={`Remove FD #${index + 1}`}
          className="h-8 gap-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
        >
          <Trash2 className="size-4" />
          <span className="hidden sm:inline">Remove</span>
        </Button>
      </CardHeader>

      <CardContent className="pt-5 pb-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {/* FD Name / Label */}
          <div className="space-y-1.5">
            <Label
              htmlFor={`${baseId}-name`}
              className="text-sm font-medium text-foreground"
            >
              FD Name / Label{" "}
              <span className="font-normal text-muted-foreground">(Optional)</span>
            </Label>
            <Input
              id={`${baseId}-name`}
              type="text"
              placeholder="e.g., HDFC 3-Year FD"
              aria-invalid={Boolean(errors?.name)}
              className="h-10"
              {...register(`fds.${index}.name`)}
            />
            <FieldErrorMessage message={errors?.name?.message} />
          </div>

          {/* Principal Amount */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor={`${baseId}-principal`}
                className="text-sm font-medium text-foreground"
              >
                Principal Amount (₹)
              </Label>
              {hasValidPrincipalPreview ? (
                <span className="text-xs font-semibold text-accent-growth tabular-nums">
                  {formatINR(principalValue)}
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
                id={`${baseId}-principal`}
                type="number"
                inputMode="decimal"
                step="any"
                min={100}
                placeholder="100000"
                aria-invalid={Boolean(errors?.principal)}
                className="h-10 pl-7 tabular-nums"
                {...register(`fds.${index}.principal`, {
                  setValueAs: parseNumericInput,
                })}
              />
            </div>
            <FieldErrorMessage message={errors?.principal?.message} />
          </div>

          {/* Annual Interest Rate */}
          <div className="space-y-1.5">
            <Label
              htmlFor={`${baseId}-rate`}
              className="text-sm font-medium text-foreground"
            >
              Annual Interest Rate (%)
            </Label>
            <div className="relative">
              <Input
                id={`${baseId}-rate`}
                type="number"
                inputMode="decimal"
                step="0.05"
                min={0.01}
                max={50}
                placeholder="7.25"
                aria-invalid={Boolean(errors?.annualRate)}
                className="h-10 pr-10 tabular-nums"
                {...register(`fds.${index}.annualRate`, {
                  setValueAs: parseNumericInput,
                })}
              />
              <span
                className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground"
                aria-hidden="true"
              >
                % p.a.
              </span>
            </div>
            <FieldErrorMessage message={errors?.annualRate?.message} />
          </div>

          {/* Investment Duration + Unit */}
          <div className="space-y-1.5">
            <Label
              htmlFor={`${baseId}-duration`}
              className="text-sm font-medium text-foreground"
            >
              Investment Duration
            </Label>
            <div className="flex items-start gap-2">
              <div className="flex-1">
                <Input
                  id={`${baseId}-duration`}
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min={0.1}
                  placeholder="3"
                  aria-invalid={Boolean(errors?.duration)}
                  className="h-10 tabular-nums"
                  {...register(`fds.${index}.duration`, {
                    setValueAs: parseNumericInput,
                  })}
                />
              </div>

              <Controller
                name={`fds.${index}.durationUnit`}
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      if (val) field.onChange(val as DurationUnit);
                    }}
                  >
                    <SelectTrigger
                      aria-label="Duration unit"
                      className="w-32 bg-card data-[size=default]:h-10"
                    >
                      <SelectValue>
                        {DURATION_UNIT_LABELS[field.value]}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent align="end">
                      {DURATION_UNITS.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {DURATION_UNIT_LABELS[unit]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <FieldErrorMessage message={errors?.duration?.message} />
          </div>

          {/* Interest Calculation Type */}
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-foreground">
              Interest Calculation Type
            </Label>
            <Controller
              name={`fds.${index}.interestType`}
              control={control}
              render={({ field }) => (
                <div
                  role="radiogroup"
                  aria-label="Interest calculation type"
                  className="grid grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={field.value === "cumulative"}
                    onClick={() => field.onChange("cumulative")}
                    className={cn(
                      "flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      field.value === "cumulative"
                        ? "border-primary bg-primary/8 text-primary"
                        : "border-border bg-card text-foreground hover:bg-muted/60"
                    )}
                  >
                    <span className="text-sm font-semibold">Cumulative</span>
                    <span className="text-xs text-muted-foreground">
                      Compound Interest
                    </span>
                  </button>

                  <button
                    type="button"
                    role="radio"
                    aria-checked={field.value === "non-cumulative"}
                    onClick={() => field.onChange("non-cumulative")}
                    className={cn(
                      "flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      field.value === "non-cumulative"
                        ? "border-primary bg-primary/8 text-primary"
                        : "border-border bg-card text-foreground hover:bg-muted/60"
                    )}
                  >
                    <span className="text-sm font-semibold">Non-cumulative</span>
                    <span className="text-xs text-muted-foreground">
                      Simple Interest
                    </span>
                  </button>
                </div>
              )}
            />
            <FieldErrorMessage message={errors?.interestType?.message} />
          </div>

          {/* Conditional Frequency Dropdown */}
          {interestType === "cumulative" ? (
            <div className="space-y-1.5">
              <Label
                htmlFor={`${baseId}-compounding`}
                className="text-sm font-medium text-foreground"
              >
                Compounding Frequency
              </Label>
              <Controller
                name={`fds.${index}.compoundingFrequency`}
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      if (val) field.onChange(val as FrequencyOption);
                    }}
                  >
                    <SelectTrigger
                      id={`${baseId}-compounding`}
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
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  Most Indian banks compound cumulative FD interest quarterly.
                </span>
              </p>
              <FieldErrorMessage
                message={errors?.compoundingFrequency?.message}
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label
                htmlFor={`${baseId}-payout`}
                className="text-sm font-medium text-foreground"
              >
                Interest Payout Frequency
              </Label>
              <Controller
                name={`fds.${index}.payoutFrequency`}
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      if (val) field.onChange(val as FrequencyOption);
                    }}
                  >
                    <SelectTrigger
                      id={`${baseId}-payout`}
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
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  Interest is paid out periodically at this interval rather than
                  compounded.
                </span>
              </p>
              <FieldErrorMessage message={errors?.payoutFrequency?.message} />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
