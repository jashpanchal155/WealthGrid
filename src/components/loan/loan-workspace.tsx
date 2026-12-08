"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, Plus } from "lucide-react";
import { GuestRestrictionModal } from "@/components/auth/guest-restriction-modal";
import { LoanFundCard } from "@/components/loan/loan-fund-card";
import {
  LoanCombinedOverview,
  LoanItemResultsPanel,
} from "@/components/loan/loan-results";
import { SaveLoanPlanDialog } from "@/components/loan/loan-save-dialog";
import { SavedLoanPlansDialog } from "@/components/loan/saved-loan-plans-dialog";
import { Button } from "@/components/ui/button";
import {
  calculateCombinedLoans,
  type LoanDriver,
  type LoanItem,
} from "@/lib/finance/loan";
import {
  createDefaultLoanItem,
  loanPortfolioSchema,
  type LoanFormItem,
  type LoanPortfolioFormValues,
  type SavedLoanPlanRecord,
} from "@/lib/schemas/loan-schema";

interface LoanWorkspaceProps {
  initialSavedPlans?: SavedLoanPlanRecord[];
  isGuest?: boolean;
}

function sanitizeForCalculation(
  items: Partial<LoanFormItem>[] | undefined
): LoanItem[] {
  if (!items || items.length === 0) {
    const def = createDefaultLoanItem(0);
    return [
      {
        ...def,
        prepaymentEnabled: Boolean(def.prepaymentEnabled),
        annualPrepayment: def.annualPrepayment ?? 50_000,
      },
    ];
  }

  return items.map((item, idx) => ({
    id: item?.id || `loan-${idx + 1}`,
    name:
      typeof item?.name === "string" && item.name.trim()
        ? item.name
        : idx === 0
          ? "Home Loan"
          : `Loan ${idx + 1}`,
    driver: item?.driver === "emi" ? "emi" : "tenure",
    loanAmount:
      typeof item?.loanAmount === "number" &&
      Number.isFinite(item.loanAmount) &&
      item.loanAmount > 0
        ? item.loanAmount
        : 0,
    interestRate:
      typeof item?.interestRate === "number" &&
      Number.isFinite(item.interestRate) &&
      item.interestRate >= 0
        ? item.interestRate
        : 0,
    tenureYears:
      typeof item?.tenureYears === "number" &&
      Number.isFinite(item.tenureYears) &&
      item.tenureYears >= 1 / 12
        ? Math.min(50, item.tenureYears)
        : 1,
    monthlyEmiBudget:
      typeof item?.monthlyEmiBudget === "number" &&
      Number.isFinite(item.monthlyEmiBudget) &&
      item.monthlyEmiBudget >= 0
        ? item.monthlyEmiBudget
        : 0,
    prepaymentEnabled: Boolean(item?.prepaymentEnabled),
    annualPrepayment:
      typeof item?.annualPrepayment === "number" &&
      Number.isFinite(item.annualPrepayment) &&
      item.annualPrepayment >= 0
        ? item.annualPrepayment
        : 0,
  }));
}

export function LoanWorkspace({
  initialSavedPlans = [],
  isGuest = false,
}: LoanWorkspaceProps) {
  const [savedPlans, setSavedPlans] =
    React.useState<SavedLoanPlanRecord[]>(initialSavedPlans);
  const [loadedTitle, setLoadedTitle] = React.useState<string | null>(null);
  const [guestModalOpen, setGuestModalOpen] = React.useState(false);

  const {
    control,
    register,
    setValue,
    reset,
    trigger,
    formState: { errors },
  } = useForm<LoanPortfolioFormValues>({
    resolver: zodResolver(loanPortfolioSchema),
    defaultValues: {
      items: [createDefaultLoanItem(0)],
    },
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = useWatch({
    control,
    name: "items",
  });

  const sanitizedItems = React.useMemo(
    () => sanitizeForCalculation(watchedItems),
    [watchedItems]
  );

  const portfolio = React.useMemo(
    () => calculateCombinedLoans(sanitizedItems),
    [sanitizedItems]
  );

  function handleAddLoan() {
    setLoadedTitle(null);
    append(createDefaultLoanItem(fields.length, crypto.randomUUID()));
  }

  function handleRemoveLoan(index: number) {
    if (fields.length <= 1) return;
    setLoadedTitle(null);
    remove(index);
  }

  function handlePlanSaved(saved: SavedLoanPlanRecord) {
    setSavedPlans((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
  }

  function handlePlanDeleted(planId: string) {
    setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
  }

  function handleLoadPlan(plan: SavedLoanPlanRecord) {
    const normalizedItems = (plan.payload?.items ?? []).map((rawItem, idx) => {
      const legacyCalcMode = (rawItem as { calcMode?: unknown })?.calcMode;
      const driver: LoanDriver =
        rawItem?.driver === "emi" || legacyCalcMode === "find_tenure"
          ? "emi"
          : "tenure";

      return {
        ...rawItem,
        id: rawItem?.id || `loan-loaded-${idx + 1}`,
        name:
          typeof rawItem?.name === "string" && rawItem.name.trim()
            ? rawItem.name
            : idx === 0
              ? "Home Loan"
              : `Loan ${idx + 1}`,
        driver,
        monthlyEmiBudget:
          typeof rawItem?.monthlyEmiBudget === "number" &&
          Number.isFinite(rawItem.monthlyEmiBudget)
            ? Math.min(50_000_000, Math.max(100, rawItem.monthlyEmiBudget))
            : 43_391,
        prepaymentEnabled: Boolean(rawItem?.prepaymentEnabled),
        annualPrepayment:
          typeof rawItem?.annualPrepayment === "number" &&
          Number.isFinite(rawItem.annualPrepayment)
            ? Math.min(5_000_000, Math.max(0, rawItem.annualPrepayment))
            : 50_000,
      };
    });

    const parsed = loanPortfolioSchema.safeParse({
      items: normalizedItems,
    });
    if (!parsed.success) return;

    reset({ items: parsed.data.items });
    setLoadedTitle(plan.title);
  }

  return (
    <div className="w-full">
      {/* Full-Width Header Band matching /sip */}
      <section className="w-full border-b border-[#16A36A]/30 bg-[#D5F2E4] dark:border-[#1E3A54] dark:bg-gradient-to-r dark:from-[#0E2236] dark:via-[#112C39] dark:to-[#0E2236]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#16A36A]/25 bg-white/95 p-2 shadow-[0_6px_18px_-6px_rgba(31,58,95,0.12)] dark:border-[#2C466B] dark:bg-white/90">
              <Image
                src="/images/33.png"
                alt="Loan and EMI Calculator"
                width={40}
                height={40}
                unoptimized
                className="h-10 w-10 object-contain"
              />
            </div>

            <div>
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F3A5F]/75 transition-colors hover:text-[#16A36A] dark:text-slate-300 dark:hover:text-[#34D399]"
                >
                  <ArrowLeft className="size-3.5" />
                  <span>Back to Toolkit</span>
                </Link>
                <span
                  aria-hidden="true"
                  className="text-xs text-[#1F3A5F]/35 dark:text-slate-500"
                >
                  •
                </span>
                <span className="inline-flex items-center rounded-full border border-[#16A36A]/20 bg-[#16A36A]/12 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
                  Multi-Loan Planner
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                <span className="text-[#1F3A5F] dark:text-slate-100">
                  Loan &amp; EMI{" "}
                </span>
                <span className="text-[#16A36A] dark:text-[#22C55E]">
                  Calculator
                </span>
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Calculate reducing-balance EMIs, payoff tenure, prepayment
                savings, and combined debt amortization schedules.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {isGuest ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setGuestModalOpen(true)}
                  className="h-10 gap-1.5 rounded-xl border border-[#16A36A]/30 bg-white px-4 text-[#1F3A5F] shadow-xs hover:bg-[#F8FAFC] dark:border-[#263D5E] dark:bg-[#111E33] dark:text-slate-100 dark:hover:bg-[#16263F]"
                >
                  <BookmarkCheck className="size-4 text-[#16A36A] dark:text-[#34D399]" />
                  <span>Saved Plans (0)</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setGuestModalOpen(true)}
                  className="h-10 gap-1.5 rounded-xl bg-[#16A36A] px-4 text-white shadow-[0_6px_16px_-4px_rgba(22,163,106,0.45)] hover:bg-[#128556]"
                >
                  <Bookmark className="size-4" />
                  <span>Save Plan</span>
                </Button>
                <GuestRestrictionModal
                  open={guestModalOpen}
                  onOpenChange={setGuestModalOpen}
                />
              </>
            ) : (
              <>
                <SavedLoanPlansDialog
                  plans={savedPlans}
                  onLoadPlan={handleLoadPlan}
                  onPlanDeleted={handlePlanDeleted}
                />
                <SaveLoanPlanDialog
                  items={sanitizedItems}
                  portfolio={portfolio}
                  onBeforeOpen={() => trigger()}
                  onSaved={handlePlanSaved}
                />
              </>
            )}
          </div>
        </div>
      </section>

      {/* Subtle Ambient Canvas Below Header */}
      <div className="w-full bg-[#F4F7FA] bg-[radial-gradient(ellipse_at_top,_rgba(22,163,106,0.06),_transparent_55%)] dark:bg-[#0B1422] dark:bg-[radial-gradient(ellipse_at_top,_rgba(34,197,94,0.08),_transparent_55%)]">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* 1. Per-Loan 50/50 Paired Rows */}
          <div>
            {fields.map((field, index) => {
              const itemResult =
                portfolio.items[index] ??
                calculateCombinedLoans([
                  sanitizedItems[index] ?? {
                    ...createDefaultLoanItem(index, field.id),
                    prepaymentEnabled: false,
                    annualPrepayment: 50_000,
                  },
                ]).items[0];

              return (
                <div
                  key={field.id}
                  className="border-b border-slate-200/80 py-6 last:border-b-0 dark:border-[#223654]"
                >
                  <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-slate-200/80 dark:lg:divide-[#223654]">
                    {/* Left Half: Loan Input Card */}
                    <div className="flex flex-col lg:pr-7">
                      <LoanFundCard
                        index={index}
                        control={control}
                        register={register}
                        setValue={setValue}
                        errors={errors.items?.[index]}
                        result={itemResult}
                        canRemove={fields.length > 1}
                        onRemove={() => handleRemoveLoan(index)}
                        className="h-full"
                      />
                    </div>

                    {/* Right Half: Individual Loan KPIs & Charts */}
                    <div className="flex flex-col lg:pl-7">
                      <LoanItemResultsPanel
                        result={itemResult}
                        chartId={field.id}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2. + Add Another Loan Action Row */}
          <div className="py-4">
            <button
              type="button"
              onClick={handleAddLoan}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#16A36A]/45 bg-gradient-to-r from-[#EFFAF4] to-[#E6F7EE] py-3 text-sm font-semibold text-[#128556] shadow-xs transition-all duration-200 hover:border-solid hover:from-[#16A36A] hover:to-[#128556] hover:text-white hover:shadow-[0_6px_18px_-4px_rgba(22,163,106,0.4)] dark:border-[#16A36A]/45 dark:from-[#102824] dark:to-[#112E28] dark:text-[#34D399] dark:hover:from-[#16A36A] dark:hover:to-[#128556] dark:hover:text-white"
            >
              <Plus className="size-4" />
              <span>Add Another Loan</span>
            </button>

            {loadedTitle ? (
              <div
                role="status"
                className="mt-3 flex items-center gap-2 rounded-xl border border-[#16A36A]/30 bg-[#16A36A]/10 px-4 py-2.5 text-sm text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]"
              >
                <CheckCircle2 className="size-4 shrink-0" />
                <span>
                  Loaded loan plan:{" "}
                  <strong className="font-semibold">{loadedTitle}</strong>
                </span>
              </div>
            ) : null}
          </div>

          {/* 3. Combined Debt Overview (when 2+ loans) + Year-by-Year Amortization Schedule */}
          <LoanCombinedOverview portfolio={portfolio} />
        </div>
      </div>
    </div>
  );
}
