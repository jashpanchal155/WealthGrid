"use client";

import * as React from "react";
import { Bookmark, CheckCircle2, Loader2 } from "lucide-react";
import { saveSipPlan } from "@/app/sip/actions";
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
import type { SipItemInput, SipPortfolioResult } from "@/lib/finance/sip";
import { formatINR } from "@/lib/format";
import type { SavedSipPlanRecord } from "@/lib/schemas/sip-schema";

interface SaveSipPlanDialogProps {
  items: SipItemInput[];
  portfolio: SipPortfolioResult;
  onBeforeOpen: () => Promise<boolean>;
  onSaved: (saved: SavedSipPlanRecord) => void;
}

export function SaveSipPlanDialog({
  items,
  portfolio,
  onBeforeOpen,
  onSaved,
}: SaveSipPlanDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [planName, setPlanName] = React.useState("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = React.useState(false);

  const defaultTitle = `SIP Portfolio — ${items.length} ${
    items.length === 1 ? "Fund" : "Funds"
  }`;

  async function handleTriggerClick() {
    const valid = await onBeforeOpen();
    if (!valid) return;

    setPlanName(defaultTitle);
    setErrorMessage(null);
    setSavedSuccess(false);
    setOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = planName.trim();

    if (!trimmed) {
      setErrorMessage("Please enter a portfolio name.");
      return;
    }
    if (trimmed.length > 80) {
      setErrorMessage("Portfolio name must be 80 characters or fewer.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    const result = await saveSipPlan(trimmed, items);
    setIsSaving(false);

    if (result.error || !result.data) {
      setErrorMessage(
        result.error ?? "Unable to save SIP portfolio. Please try again."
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
        <span>Save Portfolio</span>
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-5 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-[#0F172A] dark:text-slate-100">
              Save SIP Portfolio
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Save this multi-fund SIP configuration to reload or adjust anytime.
            </DialogDescription>
          </DialogHeader>

          {savedSuccess ? (
            <div className="space-y-4 py-2">
              <div className="flex items-start gap-2.5 rounded-lg border border-[#16A36A]/30 bg-[#16A36A]/10 px-3.5 py-3 text-sm text-[#128556] dark:border-[#16A36A]/40 dark:bg-[#16A36A]/15 dark:text-[#4ADE80]">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-semibold">Portfolio saved!</p>
                  <p className="mt-0.5 text-xs text-foreground/80">
                    &ldquo;{planName.trim()}&rdquo; is now available in Saved Plans.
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
                  htmlFor="sip-save-title"
                  className="text-sm font-medium text-[#1F3A5F] dark:text-slate-200"
                >
                  Portfolio Name
                </Label>
                <Input
                  id="sip-save-title"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                  maxLength={80}
                  placeholder="e.g., Core Equity + Midcap SIPs"
                  className="h-10"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-background p-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Invested</p>
                  <p className="mt-0.5 font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-100">
                    {formatINR(portfolio.totalInvested)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Est. Returns</p>
                  <p className="mt-0.5 font-semibold text-[#16A36A] tabular-nums dark:text-[#34D399]">
                    +{formatINR(portfolio.estimatedReturns)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Maturity</p>
                  <p className="mt-0.5 font-bold text-[#0F172A] tabular-nums dark:text-slate-100">
                    {formatINR(portfolio.totalMaturityValue)}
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
                  disabled={isSaving}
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
                      <span>Save Portfolio</span>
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
