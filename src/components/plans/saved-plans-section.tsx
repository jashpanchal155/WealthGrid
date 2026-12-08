"use client";

import * as React from "react";
import {
  BookmarkCheck,
  Calendar,
  FolderOpen,
  Loader2,
  Trash2,
} from "lucide-react";
import { deleteSavedPlan } from "@/app/actions/saved-plans";
import { AuthAlert } from "@/components/auth/auth-alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatINR } from "@/lib/format";
import type { SavedPlanRecord } from "@/lib/schemas/saved-plan-schema";

interface SavedPlansSectionProps {
  plans: SavedPlanRecord[];
  onLoadPlan: (plan: SavedPlanRecord) => void;
  onPlanDeleted: (id: string) => void;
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

/**
 * Formats an ISO timestamp (`YYYY-MM-DD...`) deterministically without Date objects
 * to avoid SSR/client timezone mismatches.
 */
function formatIsoDateDeterministic(isoString: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoString);
  if (!match) return isoString;

  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = match[3];
  const monthLabel = MONTH_NAMES[monthIdx] ?? match[2];

  return `${day} ${monthLabel} ${year}`;
}

export function SavedPlansSection({
  plans,
  onLoadPlan,
  onPlanDeleted,
}: SavedPlansSectionProps) {
  const [confirmingId, setConfirmingId] = React.useState<string | null>(null);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);

  async function handleConfirmDelete(id: string) {
    setDeletingId(id);
    setDeleteError(null);

    const result = await deleteSavedPlan(id);

    setDeletingId(null);

    if (result.error) {
      setDeleteError(result.error);
      return;
    }

    setConfirmingId(null);
    onPlanDeleted(id);
  }

  return (
    <section aria-label="Saved Plans Library" className="pt-2">
      <Card className="border border-border bg-card shadow-xs ring-0">
        <CardHeader className="border-b border-border/70 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BookmarkCheck className="size-4" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-lg font-semibold text-foreground">
                    Saved Plans
                  </CardTitle>
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary font-semibold tabular-nums"
                  >
                    {plans.length} {plans.length === 1 ? "Plan" : "Plans"}
                  </Badge>
                </div>
                <CardDescription className="text-sm text-muted-foreground">
                  Reload any saved Fixed Deposit or Ladder calculation for a fresh projection
                </CardDescription>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-5 pb-6">
          {deleteError ? (
            <AuthAlert variant="error" message={deleteError} />
          ) : null}

          {plans.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-background/60 p-6 text-center sm:p-8">
              <p className="text-sm text-muted-foreground">
                No saved plans yet. Calculate an Independent FD or Ladder plan and
                click <strong className="text-foreground">Save Plan</strong> to
                keep it here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {plans.map((plan) => {
                const isIndependent = plan.mode === "independent";
                const isConfirming = confirmingId === plan.id;
                const isDeleting = deletingId === plan.id;

                return (
                  <Card
                    key={plan.id}
                    className="border border-border bg-background/40 shadow-none ring-0"
                  >
                    <CardContent className="flex h-full flex-col justify-between gap-4 pt-4 pb-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <h3 className="truncate text-base font-semibold text-foreground">
                              {plan.title}
                            </h3>
                            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Calendar className="size-3.5" />
                              <span>
                                Saved {formatIsoDateDeterministic(plan.created_at)}
                              </span>
                            </p>
                          </div>

                          <Badge
                            className={
                              isIndependent
                                ? "shrink-0 bg-primary text-primary-foreground font-medium"
                                : "shrink-0 bg-accent-growth text-accent-growth-foreground font-medium"
                            }
                          >
                            {isIndependent ? "Independent FD" : "FD Laddering"}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-3 gap-2 rounded-lg border border-border bg-card p-3 text-xs">
                          <div>
                            <p className="text-muted-foreground">Principal</p>
                            <p className="mt-0.5 font-semibold text-foreground tabular-nums">
                              {formatINR(plan.summary_principal)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Interest</p>
                            <p className="mt-0.5 font-semibold text-accent-growth tabular-nums">
                              +{formatINR(plan.summary_interest)}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Final Value</p>
                            <p className="mt-0.5 font-bold text-primary tabular-nums">
                              {formatINR(plan.summary_maturity)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => onLoadPlan(plan)}
                          className="h-8 gap-1.5 font-medium"
                        >
                          <FolderOpen className="size-3.5" />
                          <span>Load Plan</span>
                        </Button>

                        {isConfirming ? (
                          <div className="flex items-center gap-1.5">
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
                                "Confirm?"
                              )}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={isDeleting}
                              onClick={() => setConfirmingId(null)}
                              className="h-8 text-xs text-muted-foreground"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setDeleteError(null);
                              setConfirmingId(plan.id);
                            }}
                            className="h-8 gap-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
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
        </CardContent>
      </Card>
    </section>
  );
}
