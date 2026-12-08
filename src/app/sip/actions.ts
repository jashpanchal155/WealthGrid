"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { calculateSipPortfolio, type SipItemInput } from "@/lib/finance/sip";
import {
  saveSipPlanSchema,
  type SavedSipPlanRecord,
} from "@/lib/schemas/sip-schema";
import { createClient } from "@/lib/supabase/server";

export interface SipActionResult<T> {
  data: T | null;
  error: string | null;
}

interface RawSipPlanRow {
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

function normalizeSipRow(row: RawSipPlanRow): SavedSipPlanRecord | null {
  if (row.mode !== "sip") return null;

  const rawPayload = row.payload as { items?: unknown } | null;
  const items: SipItemInput[] = Array.isArray(rawPayload?.items)
    ? (
        rawPayload.items as Array<
          Partial<SipItemInput> & { stepUpPercent?: unknown }
        >
      ).map((item, idx) => ({
        id:
          typeof item?.id === "string" && item.id.trim()
            ? item.id
            : `sip-${idx + 1}`,
        name: typeof item?.name === "string" ? item.name : `SIP ${idx + 1}`,
        monthlyInvestment:
          typeof item?.monthlyInvestment === "number" &&
          Number.isFinite(item.monthlyInvestment)
            ? item.monthlyInvestment
            : 5000,
        expectedAnnualReturn:
          typeof item?.expectedAnnualReturn === "number" &&
          Number.isFinite(item.expectedAnnualReturn)
            ? item.expectedAnnualReturn
            : 12,
        tenureYears:
          typeof item?.tenureYears === "number" &&
          Number.isFinite(item.tenureYears)
            ? Math.max(1, Math.trunc(item.tenureYears))
            : 10,
        stepUpEnabled: Boolean(item?.stepUpEnabled),
        stepUpAmount:
          typeof item?.stepUpAmount === "number" &&
          Number.isFinite(item.stepUpAmount)
            ? Math.min(100_000, Math.max(0, item.stepUpAmount))
            : 500,
      }))
    : [];

  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    mode: "sip",
    payload: { items },
    summary_principal: Number(row.summary_principal) || 0,
    summary_interest: Number(row.summary_interest) || 0,
    summary_maturity: Number(row.summary_maturity) || 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function getSavedSipPlans(): Promise<
  SipActionResult<SavedSipPlanRecord[]>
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
        error: "You must be logged in to view saved SIP plans.",
      };
    }

    const { data, error } = await supabase
      .from("saved_plans")
      .select(
        "id, user_id, title, mode, payload, summary_principal, summary_interest, summary_maturity, created_at, updated_at"
      )
      .eq("user_id", user.id)
      .eq("mode", "sip")
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const normalized = (data ?? [])
      .map((row) => normalizeSipRow(row as RawSipPlanRow))
      .filter((row): row is SavedSipPlanRecord => row !== null);

    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to load saved SIP plans.",
    };
  }
}

export async function saveSipPlan(
  planName: string,
  items: SipItemInput[]
): Promise<SipActionResult<SavedSipPlanRecord>> {
  try {
    const parsed = saveSipPlanSchema.safeParse({ planName, items });
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return {
        data: null,
        error:
          firstIssue || "Invalid SIP portfolio details. Please check your inputs.",
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Please log in to save your SIP portfolio." };
    }

    const sanitizedItems: SipItemInput[] = parsed.data.items.map((item, idx) => ({
      id: item.id,
      name: item.name.trim() || `SIP ${idx + 1}`,
      monthlyInvestment: item.monthlyInvestment,
      expectedAnnualReturn: item.expectedAnnualReturn,
      tenureYears: item.tenureYears,
      stepUpEnabled: Boolean(item.stepUpEnabled),
      stepUpAmount: item.stepUpEnabled
        ? Math.min(100_000, Math.max(0, item.stepUpAmount ?? 500))
        : 0,
    }));

    const portfolio = calculateSipPortfolio(sanitizedItems);

    const { data, error } = await supabase
      .from("saved_plans")
      .insert({
        user_id: user.id,
        title: parsed.data.planName,
        mode: "sip",
        payload: { items: sanitizedItems },
        summary_principal: portfolio.totalInvested,
        summary_interest: portfolio.estimatedReturns,
        summary_maturity: portfolio.totalMaturityValue,
      })
      .select(
        "id, user_id, title, mode, payload, summary_principal, summary_interest, summary_maturity, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return {
        data: null,
        error: error?.message ?? "Failed to save SIP portfolio.",
      };
    }

    const normalized = normalizeSipRow(data as RawSipPlanRow);
    if (!normalized) {
      return { data: null, error: "Unexpected saved SIP plan format returned." };
    }

    revalidatePath("/sip");
    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to save SIP portfolio.",
    };
  }
}

const idSchema = z.string().uuid("Invalid SIP plan identifier.");

export async function deleteSipPlan(
  planId: string
): Promise<SipActionResult<{ success: true }>> {
  try {
    const parsedId = idSchema.safeParse(planId);
    if (!parsedId.success) {
      return { data: null, error: "Invalid SIP plan identifier." };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Please log in to delete saved SIP plans." };
    }

    const { error } = await supabase
      .from("saved_plans")
      .delete()
      .eq("id", parsedId.data)
      .eq("user_id", user.id)
      .eq("mode", "sip");

    if (error) {
      return { data: null, error: error.message };
    }

    revalidatePath("/sip");
    return { data: { success: true }, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to delete SIP portfolio.",
    };
  }
}
