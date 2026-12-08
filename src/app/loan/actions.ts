"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  calculateCombinedLoans,
  type LoanDriver,
  type LoanItem,
} from "@/lib/finance/loan";
import {
  saveLoanPlanSchema,
  type SavedLoanPlanRecord,
} from "@/lib/schemas/loan-schema";
import { createClient } from "@/lib/supabase/server";

export interface LoanActionResult<T> {
  data: T | null;
  error: string | null;
}

interface RawLoanPlanRow {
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

function normalizeLoanRow(row: RawLoanPlanRow): SavedLoanPlanRecord | null {
  if (row.mode !== "loan") return null;

  const rawPayload = row.payload as { items?: unknown } | null;
  const items: LoanItem[] = Array.isArray(rawPayload?.items)
    ? (
        rawPayload.items as Array<
          Partial<LoanItem> & { calcMode?: unknown }
        >
      ).map((item, idx) => {
        const driver: LoanDriver =
          item?.driver === "emi" || item?.calcMode === "find_tenure"
            ? "emi"
            : "tenure";
        return {
          id:
            typeof item?.id === "string" && item.id.trim()
              ? item.id
              : `loan-${idx + 1}`,
          name:
            typeof item?.name === "string" && item.name.trim()
              ? item.name
              : idx === 0
                ? "Home Loan"
                : `Loan ${idx + 1}`,
          driver,
          loanAmount:
            typeof item?.loanAmount === "number" &&
            Number.isFinite(item.loanAmount)
              ? Math.min(50_000_000, Math.max(50_000, item.loanAmount))
              : 5_000_000,
          interestRate:
            typeof item?.interestRate === "number" &&
            Number.isFinite(item.interestRate)
              ? Math.min(30, Math.max(1, item.interestRate))
              : 8.5,
          tenureYears:
            typeof item?.tenureYears === "number" &&
            Number.isFinite(item.tenureYears)
              ? Math.min(50, Math.max(0.08, item.tenureYears))
              : 20,
          monthlyEmiBudget:
            typeof item?.monthlyEmiBudget === "number" &&
            Number.isFinite(item.monthlyEmiBudget)
              ? Math.min(50_000_000, Math.max(100, item.monthlyEmiBudget))
              : 43_391,
          prepaymentEnabled: Boolean(item?.prepaymentEnabled),
          annualPrepayment:
            typeof item?.annualPrepayment === "number" &&
            Number.isFinite(item.annualPrepayment)
              ? Math.min(5_000_000, Math.max(0, item.annualPrepayment))
              : 50_000,
        };
      })
    : [];

  return {
    id: row.id,
    user_id: row.user_id,
    title: row.title,
    mode: "loan",
    payload: { items },
    summary_principal: Number(row.summary_principal) || 0,
    summary_interest: Number(row.summary_interest) || 0,
    summary_maturity: Number(row.summary_maturity) || 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export async function getSavedLoanPlans(): Promise<
  LoanActionResult<SavedLoanPlanRecord[]>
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
        error: "You must be logged in to view saved loan plans.",
      };
    }

    const { data, error } = await supabase
      .from("saved_plans")
      .select(
        "id, user_id, title, mode, payload, summary_principal, summary_interest, summary_maturity, created_at, updated_at"
      )
      .eq("user_id", user.id)
      .eq("mode", "loan")
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: error.message };
    }

    const normalized = (data ?? [])
      .map((row) => normalizeLoanRow(row as RawLoanPlanRow))
      .filter((row): row is SavedLoanPlanRecord => row !== null);

    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to load saved loan plans.",
    };
  }
}

export async function saveLoanPlan(
  planName: string,
  items: LoanItem[]
): Promise<LoanActionResult<SavedLoanPlanRecord>> {
  try {
    const parsed = saveLoanPlanSchema.safeParse({ planName, items });
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message;
      return {
        data: null,
        error:
          firstIssue || "Invalid loan plan details. Please check your inputs.",
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Please log in to save your loan plan." };
    }

    const sanitizedItems: LoanItem[] = parsed.data.items.map((item, idx) => ({
      id: item.id,
      name: item.name.trim() || (idx === 0 ? "Home Loan" : `Loan ${idx + 1}`),
      driver: item.driver,
      loanAmount: item.loanAmount,
      interestRate: item.interestRate,
      tenureYears: item.tenureYears,
      monthlyEmiBudget: item.monthlyEmiBudget,
      prepaymentEnabled: Boolean(item.prepaymentEnabled),
      annualPrepayment: item.prepaymentEnabled
        ? Math.min(5_000_000, Math.max(0, item.annualPrepayment ?? 50_000))
        : 0,
    }));

    const combined = calculateCombinedLoans(sanitizedItems);
    if (combined.hasInfiniteTrap) {
      return {
        data: null,
        error:
          "One or more loans have an EMI below monthly interest. Increase the monthly EMI before saving.",
      };
    }

    const { data, error } = await supabase
      .from("saved_plans")
      .insert({
        user_id: user.id,
        title: parsed.data.planName,
        mode: "loan",
        payload: { items: sanitizedItems },
        summary_principal: combined.totalLoanAmount,
        summary_interest: combined.totalInterest,
        summary_maturity: combined.totalPayable,
      })
      .select(
        "id, user_id, title, mode, payload, summary_principal, summary_interest, summary_maturity, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      return {
        data: null,
        error: error?.message ?? "Failed to save loan plan.",
      };
    }

    const normalized = normalizeLoanRow(data as RawLoanPlanRow);
    if (!normalized) {
      return {
        data: null,
        error: "Unexpected saved loan plan format returned.",
      };
    }

    revalidatePath("/loan");
    return { data: normalized, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to save loan plan.",
    };
  }
}

const idSchema = z.string().uuid("Invalid loan plan identifier.");

export async function deleteLoanPlan(
  planId: string
): Promise<LoanActionResult<{ success: true }>> {
  try {
    const parsedId = idSchema.safeParse(planId);
    if (!parsedId.success) {
      return { data: null, error: "Invalid loan plan identifier." };
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { data: null, error: "Please log in to delete saved loan plans." };
    }

    const { error } = await supabase
      .from("saved_plans")
      .delete()
      .eq("id", parsedId.data)
      .eq("user_id", user.id)
      .eq("mode", "loan");

    if (error) {
      return { data: null, error: error.message };
    }

    revalidatePath("/loan");
    return { data: { success: true }, error: null };
  } catch (err) {
    return {
      data: null,
      error:
        err instanceof Error ? err.message : "Failed to delete loan plan.",
    };
  }
}
