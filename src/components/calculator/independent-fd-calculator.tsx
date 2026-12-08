"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { Calculator, CheckCircle2, Plus, RotateCcw } from "lucide-react";
import { FDInputCard } from "@/components/calculator/fd-input-card";
import { FDResultsSummary } from "@/components/calculator/fd-results-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { calculateIndependentPortfolio } from "@/lib/finance/fd-engine";
import type { PortfolioCalculationResult } from "@/lib/finance/types";
import { formatINR } from "@/lib/format";
import {
  createDefaultFDEntry,
  independentFDFormSchema,
  type FDEntryInput,
  type IndependentFDFormValues,
} from "@/lib/schemas/fd-schema";
import type { SavedPlanRecord } from "@/lib/schemas/saved-plan-schema";

interface IndependentFDCalculatorProps {
  initialValues?: IndependentFDFormValues;
  loadedPlanTitle?: string | null;
  onPlanSaved?: (saved: SavedPlanRecord) => void;
}

function sumValidPrincipals(fds: Partial<FDEntryInput>[] | undefined): number {
  if (!fds) return 0;
  return fds.reduce((sum, fd) => {
    const p = fd?.principal;
    if (typeof p === "number" && Number.isFinite(p) && p > 0) {
      return sum + p;
    }
    return sum;
  }, 0);
}

export function IndependentFDCalculator({
  initialValues,
  loadedPlanTitle,
  onPlanSaved,
}: IndependentFDCalculatorProps) {
  const [calcState, setCalcState] = React.useState<{
    payload: IndependentFDFormValues;
    result: PortfolioCalculationResult;
  } | null>(() =>
    initialValues
      ? {
          payload: initialValues,
          result: calculateIndependentPortfolio(initialValues.fds),
        }
      : null
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IndependentFDFormValues>({
    resolver: zodResolver(independentFDFormSchema),
    defaultValues: initialValues ?? {
      fds: [createDefaultFDEntry(0)],
    },
    mode: "onTouched",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "fds",
  });

  const watchedFds = useWatch({
    control,
    name: "fds",
  });

  const fdCount = fields.length;
  const totalPrincipalEntered = sumValidPrincipals(watchedFds);

  function handleAddFD() {
    setCalcState(null);
    append(createDefaultFDEntry(fields.length, crypto.randomUUID()));
  }

  function handleRemoveFD(index: number) {
    if (fields.length <= 1) return;
    setCalcState(null);
    remove(index);
  }

  function handleClearAll() {
    setCalcState(null);
    reset({
      fds: [createDefaultFDEntry(0)],
    });
  }

  function onValidSubmit(values: IndependentFDFormValues) {
    setCalcState({
      payload: values,
      result: calculateIndependentPortfolio(values.fds),
    });
  }

  function onInvalidSubmit() {
    setCalcState(null);
  }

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
        {/* Live Input Overview Strip */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-wrap items-center gap-2 text-sm text-foreground">
            <Badge variant="secondary" className="font-semibold text-primary">
              {fdCount} {fdCount === 1 ? "FD" : "FDs"} configured
            </Badge>
            <span
              className="hidden text-muted-foreground sm:inline"
              aria-hidden="true"
            >
              •
            </span>
            <span className="text-muted-foreground">
              Total Principal Entered:{" "}
              <strong className="font-semibold text-foreground tabular-nums">
                {formatINR(totalPrincipalEntered)}
              </strong>
            </span>
          </div>

          <p className="text-xs text-muted-foreground">
            Configure one or more Fixed Deposits to calculate and compare
          </p>
        </div>

        {/* Dynamic FD Input Cards */}
        <div className="space-y-4">
          {fields.map((field, index) => (
            <FDInputCard
              key={field.id}
              index={index}
              control={control}
              register={register}
              errors={errors.fds?.[index]}
              canRemove={fields.length > 1}
              onRemove={() => handleRemoveFD(index)}
            />
          ))}
        </div>

        {/* Action Bar */}
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={handleAddFD}
              className="h-10 gap-1.5 border-border bg-card font-medium text-foreground hover:bg-muted"
            >
              <Plus className="size-4" />
              <span>Add Another FD</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              onClick={handleClearAll}
              className="h-10 gap-1.5 font-medium text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="size-4" />
              <span>Clear All</span>
            </Button>
          </div>

          <Button type="submit" className="h-10 gap-2 px-5 font-semibold">
            <Calculator className="size-4" />
            <span>Calculate Returns</span>
          </Button>
        </div>
      </form>

      {calcState ? (
        <FDResultsSummary
          portfolio={calcState.result}
          submittedPayload={calcState.payload}
          onPlanSaved={onPlanSaved}
        />
      ) : null}
    </div>
  );
}
