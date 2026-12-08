import { z } from "zod";
import type { SipItemInput } from "@/lib/finance/sip";

export const sipItemSchema = z
  .object({
    id: z.string().min(1, "SIP identifier is required."),
    name: z
      .string()
      .trim()
      .max(60, "Fund name must be 60 characters or fewer."),
    monthlyInvestment: z
      .number({ error: "Please enter a monthly SIP amount." })
      .finite("Monthly investment must be a valid number.")
      .min(500, "Minimum monthly SIP amount is ₹500.")
      .max(5_000_000, "Maximum monthly SIP amount is ₹50,00,000."),
    expectedAnnualReturn: z
      .number({ error: "Please enter an expected annual return." })
      .finite("Expected return must be a valid number.")
      .min(1, "Expected annual return must be at least 1%.")
      .max(30, "Expected annual return cannot exceed 30%."),
    tenureYears: z
      .number({ error: "Please enter investment duration." })
      .int("Time period must be a whole number of years.")
      .min(1, "Minimum SIP duration is 1 year.")
      .max(40, "Maximum SIP duration is 40 years."),
    stepUpEnabled: z.boolean().optional(),
    stepUpAmount: z
      .number({ error: "Please enter a valid annual step-up amount." })
      .finite("Step-up amount must be a valid number.")
      .min(0, "Step-up cannot be negative.")
      .max(100_000, "Annual step-up cannot exceed ₹1,00,000.")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.stepUpEnabled) {
      const amt = data.stepUpAmount;
      if (typeof amt !== "number" || !Number.isFinite(amt) || amt < 0) {
        ctx.addIssue({
          code: "custom",
          path: ["stepUpAmount"],
          message: "Please enter a valid annual step-up amount.",
        });
      }
    }
  });

export const sipPortfolioSchema = z.object({
  items: z.array(sipItemSchema).min(1, "At least one SIP is required."),
});

export const saveSipPlanSchema = z.object({
  planName: z
    .string()
    .trim()
    .min(1, "Please enter a portfolio name.")
    .max(80, "Portfolio name must be 80 characters or fewer."),
  items: z.array(sipItemSchema).min(1, "At least one SIP is required."),
});

export type SipFormItem = z.infer<typeof sipItemSchema>;
export type SipPortfolioFormValues = z.infer<typeof sipPortfolioSchema>;

export interface SavedSipPlanRecord {
  id: string;
  user_id: string;
  title: string;
  mode: "sip";
  payload: {
    items: SipItemInput[];
  };
  summary_principal: number;
  summary_interest: number;
  summary_maturity: number;
  created_at: string;
  updated_at: string;
}

export function createDefaultSipItem(
  index = 0,
  idOverride?: string
): SipFormItem {
  return {
    id: idOverride ?? `sip-entry-${index + 1}`,
    name: `SIP ${index + 1}`,
    monthlyInvestment: 5000,
    expectedAnnualReturn: 12,
    tenureYears: 10,
    stepUpEnabled: false,
    stepUpAmount: 500,
  };
}
