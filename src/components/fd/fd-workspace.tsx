"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, Plus } from "lucide-react";
import { GuestRestrictionModal } from "@/components/auth/guest-restriction-modal";
import { FdFundCard } from "@/components/fd/fd-fund-card";
import {
  FdCombinedOverview,
  FdItemResultsPanel,
} from "@/components/fd/fd-results";
import { SaveFdPlanDialog } from "@/components/fd/fd-save-dialog";
import { SavedFdPlansDialog } from "@/components/fd/saved-fd-plans-dialog";
import { Button } from "@/components/ui/button";
import {
  calculateCombinedFDs,
  type CompoundingFrequency,
  type FDItem,
} from "@/lib/finance/fd";
import {
  createDefaultFdItem,
  fdPortfolioSchema,
  type FdFormItem,
  type FdPortfolioFormValues,
  type SavedFdPlanRecord,
} from "@/lib/schemas/fd-plan-schema";

interface FdWorkspaceProps {
  initialSavedPlans?: SavedFdPlanRecord[];
  isGuest?: boolean;
}

const VALID_COMPOUNDING: ReadonlySet<CompoundingFrequency> = new Set([
  "quarterly",
  "monthly",
  "half-yearly",
  "yearly",
]);

function sanitizeForCalculation(
  items: Partial<FdFormItem>[] | undefined
): FDItem[] {
  if (!items || items.length === 0) {
    return [createDefaultFdItem(0)];
  }

  return items.map((item, idx) => ({
    id: item?.id || `fd-${idx + 1}`,
    name:
      typeof item?.name === "string" && item.name.trim()
        ? item.name
        : `FD ${idx + 1}`,
    principal:
      typeof item?.principal === "number" &&
      Number.isFinite(item.principal) &&
      item.principal >= 0
        ? Math.min(50_000_000, item.principal)
        : 0,
    interestRate:
      typeof item?.interestRate === "number" &&
      Number.isFinite(item.interestRate) &&
      item.interestRate >= 0
        ? Math.min(15, item.interestRate)
        : 0,
    tenureYears:
      typeof item?.tenureYears === "number" &&
      Number.isFinite(item.tenureYears) &&
      item.tenureYears >= 0.25
        ? Math.min(20, item.tenureYears)
        : 1,
    compounding:
      typeof item?.compounding === "string" &&
      VALID_COMPOUNDING.has(item.compounding as CompoundingFrequency)
        ? (item.compounding as CompoundingFrequency)
        : "quarterly",
    isSeniorCitizen: Boolean(item?.isSeniorCitizen),
  }));
}

export function FdWorkspace({
  initialSavedPlans = [],
  isGuest = false,
}: FdWorkspaceProps) {
  const [savedPlans, setSavedPlans] =
    React.useState<SavedFdPlanRecord[]>(initialSavedPlans);
  const [loadedTitle, setLoadedTitle] = React.useState<string | null>(null);
  const [guestModalOpen, setGuestModalOpen] = React.useState(false);

  const {
    control,
    register,
    setValue,
    reset,
    trigger,
    formState: { errors },
  } = useForm<FdPortfolioFormValues>({
    resolver: zodResolver(fdPortfolioSchema),
    defaultValues: {
      items: [createDefaultFdItem(0)],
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
    () => calculateCombinedFDs(sanitizedItems),
    [sanitizedItems]
  );

  function handleAddFd() {
    setLoadedTitle(null);
    append(createDefaultFdItem(fields.length, crypto.randomUUID()));
  }

  function handleRemoveFd(index: number) {
    if (fields.length <= 1) return;
    setLoadedTitle(null);
    remove(index);
  }

  function handlePlanSaved(saved: SavedFdPlanRecord) {
    setSavedPlans((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
  }

  function handlePlanDeleted(planId: string) {
    setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
  }

  function handleLoadPlan(plan: SavedFdPlanRecord) {
    const rawItems = plan.payload?.items ?? [];
    const parsed = fdPortfolioSchema.safeParse({
      items: rawItems,
    });
    if (!parsed.success) return;

    reset({ items: parsed.data.items });
    setLoadedTitle(plan.title);
  }

  return (
    <div className="w-full">
      {/* Full-Width Mint Header Band Matching /sip */}
      <section className="w-full border-b border-[#16A36A]/30 bg-[#D5F2E4] dark:border-[#1E3A54] dark:bg-gradient-to-r dark:from-[#0E2236] dark:via-[#112C39] dark:to-[#0E2236]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#16A36A]/25 bg-white/95 p-2 shadow-[0_6px_18px_-6px_rgba(31,58,95,0.12)] dark:border-[#2C466B] dark:bg-white/90">
              <Image
                src="/images/11.png"
                alt="Fixed Deposit Calculator"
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
                  Multi-FD Planner
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                <span className="text-[#1F3A5F] dark:text-slate-100">
                  Fixed Deposit{" "}
                </span>
                <span className="text-[#16A36A] dark:text-[#22C55E]">
                  Calculator
                </span>
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Calculate quarterly compounded FD maturity, senior citizen yield
                boosts, and multi-deposit ladders.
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
                  <span>Save Portfolio</span>
                </Button>
                <GuestRestrictionModal
                  open={guestModalOpen}
                  onOpenChange={setGuestModalOpen}
                />
              </>
            ) : (
              <>
                <SavedFdPlansDialog
                  plans={savedPlans}
                  onLoadPlan={handleLoadPlan}
                  onPlanDeleted={handlePlanDeleted}
                />
                <SaveFdPlanDialog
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
          {/* 1. Per-FD 50/50 Paired Rows */}
          <div>
            {fields.map((field, index) => {
              const itemResult =
                portfolio.items[index] ??
                calculateCombinedFDs([
                  sanitizedItems[index] ?? createDefaultFdItem(index, field.id),
                ]).items[0];

              return (
                <div
                  key={field.id}
                  className="border-b border-slate-200/80 py-6 last:border-b-0 dark:border-[#223654]"
                >
                  <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-slate-200/80 dark:lg:divide-[#223654]">
                    {/* Left Half: FD Input Card */}
                    <div className="flex flex-col lg:pr-7">
                      <FdFundCard
                        index={index}
                        control={control}
                        register={register}
                        setValue={setValue}
                        errors={errors.items?.[index]}
                        seniorBonusInterest={itemResult.seniorBonusInterest}
                        canRemove={fields.length > 1}
                        onRemove={() => handleRemoveFd(index)}
                        className="h-full"
                      />
                    </div>

                    {/* Right Half: Individual FD KPIs & Charts */}
                    <div className="flex flex-col lg:pl-7">
                      <FdItemResultsPanel
                        item={itemResult}
                        chartId={field.id}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2. + Add Another FD Action Row */}
          <div className="py-4">
            <button
              type="button"
              onClick={handleAddFd}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#16A36A]/35 bg-gradient-to-r from-[#EFFAF4] to-[#E6F7EE] py-3 text-sm font-semibold text-[#128556] shadow-xs transition-all duration-200 hover:from-[#16A36A] hover:to-[#128556] hover:text-white hover:shadow-[0_6px_18px_-4px_rgba(22,163,106,0.4)] dark:border-[#16A36A]/45 dark:from-[#102824] dark:to-[#112E28] dark:text-[#34D399] dark:hover:from-[#16A36A] dark:hover:to-[#128556] dark:hover:text-white"
            >
              <Plus className="size-4" />
              <span>Add Another FD</span>
            </button>

            {loadedTitle ? (
              <div
                role="status"
                className="mt-3 flex items-center gap-2 rounded-xl border border-[#16A36A]/30 bg-[#16A36A]/10 px-4 py-2.5 text-sm text-[#128556] dark:border-[#16A36A]/35 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]"
              >
                <CheckCircle2 className="size-4 shrink-0" />
                <span>
                  Loaded portfolio:{" "}
                  <strong className="font-semibold">{loadedTitle}</strong>
                </span>
              </div>
            ) : null}
          </div>

          {/* 3. Bottom Section: Combined FD Summary (when 2+) & Year-by-Year Compounding Schedule */}
          <FdCombinedOverview portfolio={portfolio} />
        </div>
      </div>
    </div>
  );
}
