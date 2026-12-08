"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { calculateIndependentPortfolio } from "@/lib/finance/fd-engine";
import { calculateFDLadder } from "@/lib/finance/laddering-engine";
import {
  savePlanInputSchema,
  type SavedPlanRecord,
  type SavePlanInput,
} from "@/lib/schemas/saved-plan-schema";
import { createClient } from "@/lib/supabase/server";

export interface ActionResult<T> {
  data: T | null;
  error: string | null;
}

interface RawSavedPlanRow {
  id: string;
  user_id: string;
  title: string;
  mode: string;
  payload: unknown;
  summary_principal: number | string;
  summary_interest: number | string;
  summary_maturity: number | string;
  created_at: string;
  updated_at: string;
}

function normalizeRow(row: RawSavedPlanRow): SavedPlanRecord | null {
  if (row.mode !== "independent" && row.mode !== "laddering") {
    return null;
  }

  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    mode: row.mode,
    payload: row.payload as SavedPlanRecord["payload"],
    summary_principal: Number(row.summary_principal) || 0,
    summary_interest: Number(row.summary_interest) || 0,
    summary_maturity: Number(row.summary_maturity) || 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  } as SavedPlanRecord;
}

export async function listSavedPlans(): Promise<
  ActionResult<SavedPlanRecord[]>
> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "You must be logged in to view saved plans." };
    }

    const { data, error } = await supabase
      .from("saved_plans")
      .select(
        "id, user_id, title, mode, payload, summary_principal, summary_interest, summary_maturity, created_at, updated_at"
      )
      .eq("user_id", user.id)
      .in("mode", ["independent", "laddering"])
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const normalized = (data ?? [])
      .map((row) => normalizeRow(row as RawSavedPlanRow))
      .filter((row): row is SavedPlanRecord => row !== null);

    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to load saved plans.",
    };
  }
}

export async function savePlan(
  input: SavePlanInput
): Promise<ActionResult<SavedPlanRecord>> {
  try {
    const parsed = savePlanInputSchema.safeParse(input);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return {
        data: null,
        error: firstIssue || "Invalid plan details. Please check your inputs.",
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Please log in to save your plan." };
    }

    // Recompute summary metrics on the server with our Decimal.js engine.
    let summaryPrincipal = parsed.data.summary_principal;
    let summaryInterest = parsed.data.summary_interest;
    let summaryMaturity = parsed.data.summary_maturity;

    if (parsed.data.mode === "independent") {
      const portfolio = calculateIndependentPortfolio(
        parsed.data.payload.fds
      );
      summaryPrincipal = portfolio.summary.totalPrincipal;
      summaryInterest = portfolio.summary.totalInterest;
      summaryMaturity = portfolio.summary.totalMaturityValue;
    } else {
      const ladder = calculateFDLadder(parsed.data.payload);
      summaryPrincipal = ladder.summary.totalPrincipal;
      summaryInterest = ladder.summary.totalInterest;
      summaryMaturity = ladder.summary.totalFinalValue;
    }

    const { data, error } = await supabase
      .from("saved_plans")
      .insert({
        user_id: user.id,
        title: parsed.data.title,
        mode: parsed.data.mode,
        payload: parsed.data.payload,
        summary_principal: summaryPrincipal,
        summary_interest: summaryInterest,
        summary_maturity: summaryMaturity,
      })
      .select(
        "id, user_id, title, mode, payload, summary_principal, summary_interest, summary_maturity, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return {
        data: null,
        error: error?.message ?? "Failed to save plan. Please try again.",
      };
    }

    const normalized = normalizeRow(data as RawSavedPlanRow);
    if (!normalized) {
      return { data: null, error: "Unexpected saved plan format returned." };
    }

    revalidatePath("/fd");
    revalidatePath("/");
    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to save plan.",
    };
  }
}

const idSchema = z.string().uuid("Invalid plan identifier.");

export async function deleteSavedPlan(
  id: string
): Promise<ActionResult<{ success: true }>> {
  try {
    const parsedId = idSchema.safeParse(id);
    if (!parsedId.success) {
      return { data: null, error: "Invalid plan identifier." };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Please log in to delete saved plans." };
    }

    const { error } = await supabase
      .from("saved_plans")
      .delete()
      .eq("id", parsedId.data)
      .eq("user_id", user.id);

    if (error) {
      return { data: null, error: error.message };
    }

    revalidatePath("/fd");
    revalidatePath("/");
    return { data: { success: true }, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to delete plan.",
    };
  }
}
