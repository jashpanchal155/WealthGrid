"use client";

import * as React from "react";
import { Bookmark, CheckCircle2, Loader2 } from "lucide-react";
import { saveLoanPlan } from "@/app/loan/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CombinedLoanResult, LoanItem } from "@/lib/finance/loan";
import { formatINR } from "@/lib/format";
import type { SavedLoanPlanRecord } from "@/lib/schemas/loan-schema";

interface SaveLoanPlanDialogProps {
  items: LoanItem[];
  portfolio: CombinedLoanResult;
  onBeforeOpen: () => Promise<boolean>;
  onSaved: (saved: SavedLoanPlanRecord) => void;
}

export function SaveLoanPlanDialog({
  items,
  portfolio,
  onBeforeOpen,
  onSaved,
}: SaveLoanPlanDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [planName, setPlanName] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = React.useState(false);

  const defaultTitle =
    items.length === 1
      ? items[0]?.name.trim() || "Home Loan Plan"
      : `Loan Plan — ${items.length} Loans`;

  async function handleTriggerClick() {
    const valid = await onBeforeOpen();
    if (!valid) return;

    setPlanName(defaultTitle);
    setErrorMessage(
      portfolio.hasInfiniteTrap
        ? "One or more loans have an EMI below monthly interest. Increase the monthly EMI before saving."
        : null
    );
    setSavedSuccess(false);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = planName.trim();

    if (!trimmed) {
      setErrorMessage("Please enter a loan plan name.");
      return;
    }
    if (trimmed.length > 80) {
      setErrorMessage("Plan name must be 80 characters or fewer.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    const result = await saveLoanPlan(trimmed, items);
    setIsSaving(false);

    if (result.error || !result.data) {
      setErrorMessage(
        result.error ?? "Unable to save loan plan. Please try again."
      );
      return;
    }

    setSavedSuccess(true);
    onSaved(result.data);
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        onClick={handleTriggerClick}
        className="h-10 gap-1.5 rounded-xl bg-[#16A36A] px-4 text-white shadow-[0_6px_16px_-4px_rgba(22,163,106,0.45)] hover:bg-[#128556]"
      >
        <Bookmark className="size-4" />
        <span>Save Plan</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-[#0F172A] dark:text-slate-100">
              Save Loan Plan
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Save this loan configuration and prepayment schedule to reload
              anytime.
            </DialogDescription>
          </DialogHeader>

          {savedSuccess ? (
            <div className="space-y-4 py-2">
              <div className="flex items-start gap-2.5 rounded-lg border border-[#16A36A]/30 bg-[#16A36A]/10 px-3.5 py-3 text-sm text-[#128556] dark:border-[#16A36A]/40 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-semibold">Loan plan saved!</p>
                  <p className="mt-0.5 text-xs text-foreground/80">
                    &ldquo;{planName.trim()}&rdquo; is now available in Saved
                    Plans.
                  </p>
                </div>
              </div>
              <DialogFooter className="-mx-5 -mb-5 px-5 py-3.5">
                <Button type="button" onClick={() => setOpen(false)}>
                  Done
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage ? (
                <AuthAlert variant="error" message={errorMessage} />
              ) : null}

              <div className="space-y-1.5">
                <Label
                  htmlFor="loan-save-title"
                  className="text-sm font-medium text-[#1F3A5F] dark:text-slate-200"
                >
                  Plan Name
                </Label>
                <Input
                  id="loan-save-title"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  maxLength={80}
                  placeholder="e.g., Home + Car Repayment Plan"
                  className="h-10"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-background p-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Principal</p>
                  <p className="mt-0.5 font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-100">
                    {formatINR(portfolio.totalLoanAmount)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Interest</p>
                  <p className="mt-0.5 font-semibold text-[#D97706] tabular-nums dark:text-amber-400">
                    {formatINR(portfolio.totalInterest)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Payable</p>
                  <p className="mt-0.5 font-bold text-[#0F172A] tabular-nums dark:text-slate-100">
                    {formatINR(portfolio.totalPayable)}
                  </p>
                </div>
              </div>

              <DialogFooter className="-mx-5 -mb-5 px-5 py-3.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  disabled={isSaving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSaving || portfolio.hasInfiniteTrap}
                  className="gap-1.5 bg-[#1F3A5F] text-white hover:bg-[#162B47] dark:bg-[#2B5282] dark:hover:bg-[#36649D]"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="size-4" />
                      <span>Save Plan</span>
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
