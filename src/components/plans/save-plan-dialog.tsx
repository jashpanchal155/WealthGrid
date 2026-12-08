"use client";

import * as React from "react";
import { Bookmark, CheckCircle2, Loader2 } from "lucide-react";
import { savePlan } from "@/app/actions/saved-plans";
import { AuthAlert } from "@/components/auth/auth-alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatINR } from "@/lib/format";
import type { IndependentFDFormValues } from "@/lib/schemas/fd-schema";
import type { FDLadderInput } from "@/lib/schemas/laddering-schema";
import type { SavedPlanRecord } from "@/lib/schemas/saved-plan-schema";

type SavePlanPropsData =
  | {
      mode: "independent";
      payload: IndependentFDFormValues;
      summaryPrincipal: number;
      summaryInterest: number;
      summaryMaturity: number;
      defaultTitle: string;
    }
  | {
      mode: "laddering";
      payload: FDLadderInput;
      summaryPrincipal: number;
      summaryInterest: number;
      summaryMaturity: number;
      defaultTitle: string;
    };

interface SavePlanDialogProps {
  planData: SavePlanPropsData;
  onSaved?: (saved: SavedPlanRecord) => void;
}

export function SavePlanDialog({ planData, onSaved }: SavePlanDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState(planData.defaultTitle);
  const [isSaving, setIsSaving] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = React.useState(false);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setTitle(planData.defaultTitle);
      setErrorMessage(null);
      setSavedSuccess(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) {
      setErrorMessage("Please enter a title for your plan.");
      return;
    }
    if (trimmed.length > 80) {
      setErrorMessage("Plan title must be 80 characters or fewer.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    const result = await savePlan(
      planData.mode === "independent"
        ? {
            title: trimmed,
            mode: "independent",
            payload: planData.payload,
            summary_principal: planData.summaryPrincipal,
            summary_interest: planData.summaryInterest,
            summary_maturity: planData.summaryMaturity,
          }
        : {
            title: trimmed,
            mode: "laddering",
            payload: planData.payload,
            summary_principal: planData.summaryPrincipal,
            summary_interest: planData.summaryInterest,
            summary_maturity: planData.summaryMaturity,
          }
    );

    setIsSaving(false);

    if (result.error || !result.data) {
      setErrorMessage(result.error ?? "Unable to save plan. Please try again.");
      return;
    }

    setSavedSuccess(true);
    onSaved?.(result.data);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            type="button"
            size="sm"
            className="h-9 gap-1.5 bg-accent-growth text-accent-growth-foreground hover:bg-accent-growth/90"
          />
        }
      >
        <Bookmark className="size-4" />
        <span>Save Plan</span>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md p-5">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            Save FD Plan
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Save this calculation to your account so you can reload and recalculate anytime.
          </DialogDescription>
        </DialogHeader>

        {savedSuccess ? (
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-2.5 rounded-lg border border-accent-growth/30 bg-accent-growth/10 px-3.5 py-3 text-sm text-accent-growth">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              <div>
                <p className="font-semibold">Plan saved to your library!</p>
                <p className="mt-0.5 text-xs text-foreground/80">
                  &ldquo;{title.trim()}&rdquo; is now available in your Saved Plans list.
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
                htmlFor="save-plan-title"
                className="text-sm font-medium text-foreground"
              >
                Plan Title
              </Label>
              <Input
                id="save-plan-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={80}
                placeholder="e.g., Retirement 5-Year Ladder"
                className="h-10"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-background p-3 text-xs">
              <div>
                <p className="text-muted-foreground">Principal</p>
                <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                  {formatINR(planData.summaryPrincipal)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Interest</p>
                <p className="mt-0.5 font-semibold text-accent-growth tabular-nums">
                  +{formatINR(planData.summaryInterest)}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Final Value</p>
                <p className="mt-0.5 font-bold text-primary tabular-nums">
                  {formatINR(planData.summaryMaturity)}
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
              <Button type="submit" disabled={isSaving} className="gap-1.5">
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
  );
}
