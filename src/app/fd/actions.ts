"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  calculateCombinedFDs,
  type CompoundingFrequency,
  type FDItem,
} from "@/lib/finance/fd";
import {
  saveFdPlanSchema,
  type SavedFdPlanRecord,
} from "@/lib/schemas/fd-plan-schema";
import { createClient } from "@/lib/supabase/server";

export interface FdActionResult<T> {
  data: T | null;
  error: string | null;
}

interface RawFdPlanRow {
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

const VALID_COMPOUNDING: ReadonlySet<CompoundingFrequency> = new Set([
  "quarterly",
  "monthly",
  "half-yearly",
  "yearly",
]);

function normalizeCompounding(value: unknown): CompoundingFrequency {
  if (
    typeof value === "string" &&
    VALID_COMPOUNDING.has(value as CompoundingFrequency)
  ) {
    return value as CompoundingFrequency;
  }
  return "quarterly";
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function sanitizeFdItem(item: Partial<FDItem> | undefined, idx: number): FDItem {
  return {
    id:
      typeof item?.id === "string" && item.id.trim()
        ? item.id
        : `fd-${idx + 1}`,
    name:
      typeof item?.name === "string" && item.name.trim()
        ? item.name.trim()
        : `FD ${idx + 1}`,
    principal:
      typeof item?.principal === "number" && Number.isFinite(item.principal)
        ? clamp(item.principal, 5_000, 50_000_000)
        : 500_000,
    interestRate:
      typeof item?.interestRate === "number" &&
      Number.isFinite(item.interestRate)
        ? clamp(item.interestRate, 0, 15)
        : 7.5,
    tenureYears:
      typeof item?.tenureYears === "number" &&
      Number.isFinite(item.tenureYears)
        ? clamp(item.tenureYears, 0.25, 20)
        : 5,
    compounding: normalizeCompounding(item?.compounding),
    isSeniorCitizen: Boolean(item?.isSeniorCitizen),
  };
}

function normalizeFdRow(row: RawFdPlanRow): SavedFdPlanRecord | null {
  if (row.mode !== "fd") return null;

  const rawPayload = row.payload as { items?: unknown } | null;
  const items: FDItem[] = Array.isArray(rawPayload?.items)
    ? (rawPayload.items as Array<Partial<FDItem>>).map((item, idx) =>
        sanitizeFdItem(item, idx)
      )
    : [];

  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    mode: "fd",
    payload: { items },
    summary_principal: Number(row.summary_principal) || 0,
    summary_interest: Number(row.summary_interest) || 0,
    summary_maturity: Number(row.summary_maturity) || 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function getSavedFdPlans(): Promise<
  FdActionResult<SavedFdPlanRecord[]>
> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        data: null,
        error: "You must be logged in to view saved FD plans.",
      };
    }

    const { data, error } = await supabase
      .from("saved_plans")
      .select(
        "id, user_id, title, mode, payload, summary_principal, summary_interest, summary_maturity, created_at, updated_at"
      )
      .eq("user_id", user.id)
      .eq("mode", "fd")
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const normalized = (data ?? [])
      .map((row) => normalizeFdRow(row as RawFdPlanRow))
      .filter((row): row is SavedFdPlanRecord => row !== null);

    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to load saved FD plans.",
    };
  }
}

export async function saveFdPlan(
  planName: string,
  items: FDItem[]
): Promise<FdActionResult<SavedFdPlanRecord>> {
  try {
    const parsed = saveFdPlanSchema.safeParse({ planName, items });
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return {
        data: null,
        error:
          firstIssue || "Invalid FD portfolio details. Please check your inputs.",
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Please log in to save your FD portfolio." };
    }

    const sanitizedItems: FDItem[] = parsed.data.items.map((item, idx) =>
      sanitizeFdItem(item, idx)
    );
    const portfolio = calculateCombinedFDs(sanitizedItems);

    const { data, error } = await supabase
      .from("saved_plans")
      .insert({
        user_id: user.id,
        title: parsed.data.planName,
        mode: "fd",
        payload: { items: sanitizedItems },
        summary_principal: portfolio.totalPrincipal,
        summary_interest: portfolio.totalInterest,
        summary_maturity: portfolio.totalMaturityValue,
      })
      .select(
        "id, user_id, title, mode, payload, summary_principal, summary_interest, summary_maturity, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return {
        data: null,
        error: error?.message ?? "Failed to save FD portfolio.",
      };
    }

    const normalized = normalizeFdRow(data as RawFdPlanRow);
    if (!normalized) {
      return { data: null, error: "Unexpected saved FD plan format returned." };
    }

    revalidatePath("/fd");
    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to save FD portfolio.",
    };
  }
}

const idSchema = z.string().uuid("Invalid FD plan identifier.");

export async function deleteFdPlan(
  planId: string
): Promise<FdActionResult<{ success: true }>> {
  try {
    const parsedId = idSchema.safeParse(planId);
    if (!parsedId.success) {
      return { data: null, error: "Invalid FD plan identifier." };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Please log in to delete saved FD plans." };
    }

    const { error } = await supabase
      .from("saved_plans")
      .delete()
      .eq("id", parsedId.data)
      .eq("user_id", user.id)
      .eq("mode", "fd");

    if (error) {
      return { data: null, error: error.message };
    }

    revalidatePath("/fd");
    return { data: { success: true }, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to delete FD portfolio.",
    };
  }
}
