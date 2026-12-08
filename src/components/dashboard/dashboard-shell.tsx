"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Calculator, Layers } from "lucide-react";
import { IndependentFDCalculator } from "@/components/calculator/independent-fd-calculator";
import { FDLadderingPlanner } from "@/components/laddering/fd-laddering-planner";
import { SavedPlansSection } from "@/components/plans/saved-plans-section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  independentFDFormSchema,
  type IndependentFDFormValues,
} from "@/lib/schemas/fd-schema";
import {
  fdLadderSchema,
  type FDLadderInput,
} from "@/lib/schemas/laddering-schema";
import type { SavedPlanRecord } from "@/lib/schemas/saved-plan-schema";

type PlannerMode = "independent" | "laddering";

interface DashboardShellProps {
  initialPlans?: SavedPlanRecord[];
}

interface LoadedIndependentState {
  loadKey: string;
  title: string;
  payload: IndependentFDFormValues;
}

interface LoadedLadderState {
  loadKey: string;
  title: string;
  payload: FDLadderInput;
}

export function DashboardShell({ initialPlans = [] }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const workspaceRef = React.useRef<HTMLDivElement>(null);

  const [savedPlans, setSavedPlans] =
    React.useState<SavedPlanRecord[]>(initialPlans);
  const [loadSeq, setLoadSeq] = React.useState(0);
  const [loadedIndependent, setLoadedIndependent] =
    React.useState<LoadedIndependentState | null>(null);
  const [loadedLadder, setLoadedLadder] =
    React.useState<LoadedLadderState | null>(null);

  const activeMode: PlannerMode =
    searchParams.get("mode") === "laddering" ? "laddering" : "independent";

  function navigateToMode(nextMode: PlannerMode) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("mode", nextMode);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function handleModeChange(value: string) {
    const nextMode: PlannerMode =
      value === "laddering" ? "laddering" : "independent";
    navigateToMode(nextMode);
  }

  function handlePlanSaved(newPlan: SavedPlanRecord) {
    setSavedPlans((prev) => [newPlan, ...prev.filter((p) => p.id !== newPlan.id)]);
  }

  function handlePlanDeleted(deletedId: string) {
    setSavedPlans((prev) => prev.filter((p) => p.id !== deletedId));
  }

  function handleLoadPlan(plan: SavedPlanRecord) {
    const nextSeq = loadSeq + 1;
    setLoadSeq(nextSeq);
    const loadKey = `${plan.id}-${nextSeq}`;

    if (plan.mode === "independent") {
      const parsed = independentFDFormSchema.safeParse(plan.payload);
      if (!parsed.success) return;

      setLoadedIndependent({
        loadKey,
        title: plan.title,
        payload: parsed.data,
      });
      navigateToMode("independent");
    } else {
      const parsed = fdLadderSchema.safeParse(plan.payload);
      if (!parsed.success) return;

      setLoadedLadder({
        loadKey,
        title: plan.title,
        payload: parsed.data,
      });
      navigateToMode("laddering");
    }

    workspaceRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  return (
    <div className="space-y-10">
      <div ref={workspaceRef} className="scroll-mt-20">
        <Tabs
          value={activeMode}
          onValueChange={handleModeChange}
          className="w-full space-y-6"
        >
          <TabsList className="grid w-full max-w-lg grid-cols-1 items-stretch rounded-xl border border-border bg-muted/70 p-1 group-data-horizontal/tabs:h-auto sm:grid-cols-2">
            <TabsTrigger
              value="independent"
              className="h-auto gap-2 rounded-lg px-4 py-2 text-sm font-medium data-active:bg-card data-active:text-primary data-active:shadow-xs"
            >
              <Calculator className="size-4" />
              <span>Independent FD Calculator</span>
            </TabsTrigger>
            <TabsTrigger
              value="laddering"
              className="h-auto gap-2 rounded-lg px-4 py-2 text-sm font-medium data-active:bg-card data-active:text-primary data-active:shadow-xs"
            >
              <Layers className="size-4" />
              <span>FD Laddering Planner</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="independent" className="mt-0">
            <IndependentFDCalculator
              key={loadedIndependent?.loadKey ?? "default-independent"}
              initialValues={loadedIndependent?.payload}
              loadedPlanTitle={loadedIndependent?.title ?? null}
              onPlanSaved={handlePlanSaved}
            />
          </TabsContent>

          <TabsContent value="laddering" className="mt-0">
            <FDLadderingPlanner
              key={loadedLadder?.loadKey ?? "default-laddering"}
              initialValues={loadedLadder?.payload}
              loadedPlanTitle={loadedLadder?.title ?? null}
              onPlanSaved={handlePlanSaved}
            />
          </TabsContent>
        </Tabs>
      </div>

      <SavedPlansSection
        plans={savedPlans}
        onLoadPlan={handleLoadPlan}
        onPlanDeleted={handlePlanDeleted}
      />
    </div>
  );
}
