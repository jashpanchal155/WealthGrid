"use client";

import * as React from "react";
import {
  BookmarkCheck,
  Calendar,
  FolderOpen,
  Loader2,
  Trash2,
} from "lucide-react";
import { deleteFdPlan } from "@/app/fd/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatINR } from "@/lib/format";
import type { SavedFdPlanRecord } from "@/lib/schemas/fd-plan-schema";

interface SavedFdPlansDialogProps {
  plans: SavedFdPlanRecord[];
  onLoadPlan: (plan: SavedFdPlanRecord) => void;
  onPlanDeleted: (planId: string) => void;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function formatIsoDateDeterministic(isoString: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoString);
  if (!match) return isoString;

  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = match[3];
  const monthLabel = MONTH_NAMES[monthIdx] ?? match[2];
  return `${day} ${monthLabel} ${year}`;
}

export function SavedFdPlansDialog({
  plans,
  onLoadPlan,
  onPlanDeleted,
}: SavedFdPlansDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [confirmingId, setConfirmingId] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  async function handleConfirmDelete(planId: string) {
    setDeletingId(planId);
    setDeleteError(null);

    const result = await deleteFdPlan(planId);
    setDeletingId(null);

    if (result.error) {
      setDeleteError(result.error);
      return;
    }

    setConfirmingId(null);
    onPlanDeleted(planId);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-10 gap-1.5 rounded-xl border border-[#16A36A]/30 bg-white px-4 text-[#1F3A5F] shadow-xs hover:bg-[#F8FAFC] dark:border-[#263D5E] dark:bg-[#111E33] dark:text-slate-100 dark:hover:bg-[#16263F]"
          />
        }
      >
        <BookmarkCheck className="size-4 text-[#16A36A] dark:text-[#34D399]" />
        <span>Saved Plans ({plans.length})</span>
      </DialogTrigger>

      <DialogContent className="max-h-[85vh] overflow-y-auto p-6 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold text-[#0F172A] dark:text-slate-100">
            <span>Saved FD Portfolios</span>
            <Badge
              variant="secondary"
              className="bg-[#1F3A5F]/10 font-semibold text-[#1F3A5F] tabular-nums dark:bg-[#16263F] dark:text-slate-200"
            >
              {plans.length} {plans.length === 1 ? "Plan" : "Plans"}
            </Badge>
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Load a saved Fixed Deposit portfolio to review or modify projections.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {deleteError ? (
            <AuthAlert variant="error" message={deleteError} />
          ) : null}

          {plans.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-background/70 p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No saved FD portfolios yet. Configure your deposits and click{" "}
                <strong className="text-foreground">Save Portfolio</strong> to
                keep them here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {plans.map((plan) => {
                const fdCount = plan.payload?.items?.length ?? 0;
                const isConfirming = confirmingId === plan.id;
                const isDeleting = deletingId === plan.id;

                return (
                  <Card
                    key={plan.id}
                    className="border border-border bg-background/50 shadow-none ring-0"
                  >
                    <CardContent className="space-y-3 pt-4 pb-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <h3 className="truncate text-base font-semibold text-[#0F172A] dark:text-slate-100">
                            {plan.title}
                          </h3>
                          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Calendar className="size-3.5" />
                            <span>
                              Saved {formatIsoDateDeterministic(plan.created_at)}
                            </span>
                          </p>
                        </div>

                        <Badge className="bg-[#16A36A] font-medium text-white tabular-nums">
                          {fdCount} {fdCount === 1 ? "FD" : "FDs"}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-card p-3 text-xs">
                        <div>
                          <p className="text-muted-foreground">Total Deposit</p>
                          <p className="mt-0.5 font-semibold text-[#1F3A5F] tabular-nums dark:text-slate-100">
                            {formatINR(plan.summary_principal)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Interest Earned</p>
                          <p className="mt-0.5 font-semibold text-[#16A36A] tabular-nums dark:text-[#34D399]">
                            +{formatINR(plan.summary_interest)}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Maturity Value</p>
                          <p className="mt-0.5 font-bold text-[#0F172A] tabular-nums dark:text-slate-100">
                            {formatINR(plan.summary_maturity)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            onLoadPlan(plan);
                            setOpen(false);
                          }}
                          className="h-8 gap-1.5 bg-[#1F3A5F] font-medium text-white hover:bg-[#162B47] dark:bg-[#2B5282] dark:hover:bg-[#36649D]"
                        >
                          <FolderOpen className="size-3.5" />
                          <span>Load</span>
                        </Button>

                        {isConfirming ? (
                          <div className="flex items-center gap-1.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={isDeleting}
                              onClick={() => setConfirmingId(null)}
                              className="h-8 text-xs"
                            >
                              Cancel
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={isDeleting}
                              onClick={() => handleConfirmDelete(plan.id)}
                              className="h-8 gap-1 text-xs"
                            >
                              {isDeleting ? (
                                <>
                                  <Loader2 className="size-3.5 animate-spin" />
                                  <span>Deleting...</span>
                                </>
                              ) : (
                                <span>Confirm Delete</span>
                              )}
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setDeleteError(null);
                              setConfirmingId(plan.id);
                            }}
                            className="h-8 gap-1 border-destructive/30 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="size-3.5" />
                            <span>Delete</span>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
