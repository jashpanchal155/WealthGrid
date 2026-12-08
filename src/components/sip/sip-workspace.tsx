"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { ArrowLeft, Bookmark, BookmarkCheck, CheckCircle2, Plus } from "lucide-react";
import { GuestRestrictionModal } from "@/components/auth/guest-restriction-modal";
import { SavedSipPlansDialog } from "@/components/sip/saved-sip-plans-dialog";
import { SipFundCard } from "@/components/sip/sip-fund-card";
import {
  SipCombinedOverview,
  SipItemResultsPanel,
} from "@/components/sip/sip-results";
import { SaveSipPlanDialog } from "@/components/sip/sip-save-dialog";
import { Button } from "@/components/ui/button";
import { calculateSipPortfolio, type SipItemInput } from "@/lib/finance/sip";
import {
  createDefaultSipItem,
  sipPortfolioSchema,
  type SavedSipPlanRecord,
  type SipFormItem,
  type SipPortfolioFormValues,
} from "@/lib/schemas/sip-schema";

interface SipWorkspaceProps {
  initialSavedPlans?: SavedSipPlanRecord[];
  isGuest?: boolean;
}

function sanitizeForCalculation(
  items: Partial<SipFormItem>[] | undefined
): SipItemInput[] {
  if (!items || items.length === 0) {
    return [createDefaultSipItem(0)];
  }

  return items.map((item, idx) => ({
    id: item?.id || `sip-${idx + 1}`,
    name: typeof item?.name === "string" ? item.name : `SIP ${idx + 1}`,
    monthlyInvestment:
      typeof item?.monthlyInvestment === "number" &&
      Number.isFinite(item.monthlyInvestment) &&
      item.monthlyInvestment > 0
        ? item.monthlyInvestment
        : 0,
    expectedAnnualReturn:
      typeof item?.expectedAnnualReturn === "number" &&
      Number.isFinite(item.expectedAnnualReturn) &&
      item.expectedAnnualReturn >= 0
        ? item.expectedAnnualReturn
        : 0,
    tenureYears:
      typeof item?.tenureYears === "number" &&
      Number.isFinite(item.tenureYears) &&
      item.tenureYears >= 1
        ? Math.min(40, Math.trunc(item.tenureYears))
        : 1,
    stepUpEnabled: Boolean(item?.stepUpEnabled),
    stepUpAmount:
      typeof item?.stepUpAmount === "number" &&
      Number.isFinite(item.stepUpAmount) &&
      item.stepUpAmount >= 0
        ? item.stepUpAmount
        : 0,
  }));
}

export function SipWorkspace({
  initialSavedPlans = [],
  isGuest = false,
}: SipWorkspaceProps) {
  const [savedPlans, setSavedPlans] =
    React.useState<SavedSipPlanRecord[]>(initialSavedPlans);
  const [loadedTitle, setLoadedTitle] = React.useState<string | null>(null);
  const [guestModalOpen, setGuestModalOpen] = React.useState(false);

  const {
    control,
    register,
    setValue,
    reset,
    trigger,
    formState: { errors },
  } = useForm<SipPortfolioFormValues>({
    resolver: zodResolver(sipPortfolioSchema),
    defaultValues: {
      items: [createDefaultSipItem(0)],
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
    () => calculateSipPortfolio(sanitizedItems),
    [sanitizedItems]
  );

  function handleAddSip() {
    setLoadedTitle(null);
    append(createDefaultSipItem(fields.length, crypto.randomUUID()));
  }

  function handleRemoveSip(index: number) {
    if (fields.length <= 1) return;
    setLoadedTitle(null);
    remove(index);
  }

  function handlePlanSaved(saved: SavedSipPlanRecord) {
    setSavedPlans((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
  }

  function handlePlanDeleted(planId: string) {
    setSavedPlans((prev) => prev.filter((p) => p.id !== planId));
  }

  function handleLoadPlan(plan: SavedSipPlanRecord) {
    const fallbackItems = (plan.payload?.items ?? []).map((rawItem) => ({
      ...rawItem,
      stepUpAmount:
        typeof rawItem?.stepUpAmount === "number" &&
        Number.isFinite(rawItem.stepUpAmount)
          ? Math.min(100_000, Math.max(0, rawItem.stepUpAmount))
          : 500,
    }));

    const parsed = sipPortfolioSchema.safeParse({
      items: fallbackItems,
    });
    if (!parsed.success) return;

    reset({ items: parsed.data.items });
    setLoadedTitle(plan.title);
  }

  return (
    <div className="w-full">
      {/* Full-Width Header Band */}
      <section className="w-full border-b border-[#16A36A]/30 bg-[#D5F2E4] dark:border-[#1E3A54] dark:bg-gradient-to-r dark:from-[#0E2236] dark:via-[#112C39] dark:to-[#0E2236]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#16A36A]/25 bg-white/95 p-2 shadow-[0_6px_18px_-6px_rgba(31,58,95,0.12)] dark:border-[#2C466B] dark:bg-white/90">
              <Image
                src="/images/22.png"
                alt="SIP Portfolio Calculator"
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
                  Multi-Fund Planner
                </span>
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                <span className="text-[#1F3A5F] dark:text-slate-100">
                  SIP Portfolio{" "}
                </span>
                <span className="text-[#16A36A] dark:text-[#22C55E]">
                  Calculator
                </span>
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Plan single or multi-fund systematic investments with combined
                portfolio projections.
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
                <SavedSipPlansDialog
                  plans={savedPlans}
                  onLoadPlan={handleLoadPlan}
                  onPlanDeleted={handlePlanDeleted}
                />
                <SaveSipPlanDialog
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
          {/* 1. Per-SIP Paired Rows (Repeated for Every SIP in the Portfolio) */}
          <div>
            {fields.map((field, index) => {
              const itemResult =
                portfolio.items[index] ??
                calculateSipPortfolio([
                  sanitizedItems[index] ?? createDefaultSipItem(index, field.id),
                ]).items[0];

              return (
                <div
                  key={field.id}
                  className="border-b border-slate-200/80 py-6 last:border-b-0 dark:border-[#223654]"
                >
                  <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-slate-200/80 dark:lg:divide-[#223654]">
                    {/* Left Half: SIP Input Card */}
                    <div className="flex flex-col lg:pr-7">
                      <SipFundCard
                        index={index}
                        control={control}
                        register={register}
                        setValue={setValue}
                        errors={errors.items?.[index]}
                        canRemove={fields.length > 1}
                        onRemove={() => handleRemoveSip(index)}
                        className="h-full"
                      />
                    </div>

                    {/* Right Half: Individual SIP KPIs & Charts */}
                    <div className="flex flex-col lg:pl-7">
                      <SipItemResultsPanel
                        item={itemResult}
                        chartId={field.id}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2. + Add Another SIP Action Row */}
          <div className="py-4">
            <button
              type="button"
              onClick={handleAddSip}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#16A36A]/35 bg-gradient-to-r from-[#EFFAF4] to-[#E6F7EE] py-3 text-sm font-semibold text-[#128556] shadow-xs transition-all duration-200 hover:from-[#16A36A] hover:to-[#128556] hover:text-white hover:shadow-[0_6px_18px_-4px_rgba(22,163,106,0.4)] dark:border-[#16A36A]/45 dark:from-[#102824] dark:to-[#112E28] dark:text-[#34D399] dark:hover:from-[#16A36A] dark:hover:to-[#128556] dark:hover:text-white"
            >
              <Plus className="size-4" />
              <span>Add Another SIP</span>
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

          {/* 3. Bottom Section: Combined Portfolio Summary & 2 Combined Graphs */}
          <SipCombinedOverview portfolio={portfolio} />
        </div>
      </div>
    </div>
  );
}
