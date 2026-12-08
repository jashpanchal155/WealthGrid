import { z } from "zod";
import type { CompoundingFrequency, FDItem } from "@/lib/finance/fd";

export const compoundingFrequencySchema = z.enum([
  "quarterly",
  "monthly",
  "half-yearly",
  "yearly",
]);

export const fdItemSchema = z.object({
  id: z.string().min(1, "FD identifier is required."),
  name: z
    .string()
    .trim()
    .max(60, "FD name must be 60 characters or fewer."),
  principal: z
    .number({ error: "Please enter a deposit amount." })
    .finite("Deposit amount must be a valid number.")
    .min(5_000, "Minimum deposit amount is ₹5,000.")
    .max(50_000_000, "Maximum deposit amount is ₹5,00,00,000."),
  interestRate: z
    .number({ error: "Please enter an interest rate." })
    .finite("Interest rate must be a valid number.")
    .min(0, "Interest rate cannot be negative.")
    .max(15, "Interest rate cannot exceed 15%."),
  tenureYears: z
    .number({ error: "Please enter a tenure in years." })
    .finite("Tenure must be a valid number.")
    .min(0.25, "Minimum FD tenure is 0.25 years (3 months).")
    .max(20, "Maximum FD tenure is 20 years."),
  compounding: compoundingFrequencySchema,
  isSeniorCitizen: z.boolean(),
});

export const fdPortfolioSchema = z.object({
  items: z.array(fdItemSchema).min(1, "At least one FD is required."),
});

export const saveFdPlanSchema = z.object({
  planName: z
    .string()
    .trim()
    .min(1, "Please enter a portfolio name.")
    .max(80, "Portfolio name must be 80 characters or fewer."),
  items: z.array(fdItemSchema).min(1, "At least one FD is required."),
});

export type FdFormItem = z.infer<typeof fdItemSchema>;
export type FdPortfolioFormValues = z.infer<typeof fdPortfolioSchema>;

export interface SavedFdPlanRecord {
  id: string;
  user_id: string;
  title: string;
  mode: "fd";
  payload: {
    items: FDItem[];
  };
  summary_principal: number;
  summary_interest: number;
  summary_maturity: number;
  created_at: string;
  updated_at: string;
}

export function createDefaultFdItem(
  index = 0,
  idOverride?: string
): FdFormItem {
  return {
    id: idOverride ?? `fd-entry-${index + 1}`,
    name: `FD ${index + 1}`,
    principal: 500_000,
    interestRate: 7.5,
    tenureYears: 5,
    compounding: "quarterly" satisfies CompoundingFrequency,
    isSeniorCitizen: false,
  };
}
