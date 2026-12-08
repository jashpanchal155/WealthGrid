import { z } from "zod";
import {
  computeStandardEmi,
  type LoanItem,
  type LoanPreset,
} from "@/lib/finance/loan";

export const LOAN_PRESETS: Array<{
  key: Exclude<LoanPreset, "custom">;
  label: string;
  name: string;
  loanAmount: number;
  interestRate: number;
  tenureYears: number;
  monthlyEmiBudget: number;
}> = [
  {
    key: "home",
    label: "Home",
    name: "Home Loan",
    loanAmount: 5_000_000,
    interestRate: 8.5,
    tenureYears: 20,
    monthlyEmiBudget: Math.round(computeStandardEmi(5_000_000, 8.5, 20)),
  },
  {
    key: "car",
    label: "Car",
    name: "Car Loan",
    loanAmount: 1_000_000,
    interestRate: 9.2,
    tenureYears: 5,
    monthlyEmiBudget: Math.round(computeStandardEmi(1_000_000, 9.2, 5)),
  },
  {
    key: "education",
    label: "Edu",
    name: "Education Loan",
    loanAmount: 1_500_000,
    interestRate: 9.5,
    tenureYears: 10,
    monthlyEmiBudget: Math.round(computeStandardEmi(1_500_000, 9.5, 10)),
  },
  {
    key: "personal",
    label: "Personal",
    name: "Personal Loan",
    loanAmount: 500_000,
    interestRate: 12.5,
    tenureYears: 3,
    monthlyEmiBudget: Math.round(computeStandardEmi(500_000, 12.5, 3)),
  },
];

export const loanItemSchema = z
  .object({
    id: z.string().min(1, "Loan identifier is required."),
    name: z
      .string()
      .trim()
      .max(60, "Loan name must be 60 characters or fewer."),
    driver: z.enum(["tenure", "emi"]),
    loanAmount: z
      .number({ error: "Please enter a valid loan amount." })
      .finite("Loan amount must be a valid number.")
      .min(50_000, "Minimum loan amount is ₹50,000.")
      .max(50_000_000, "Maximum loan amount is ₹5,00,00,000."),
    interestRate: z
      .number({ error: "Please enter an annual interest rate." })
      .finite("Interest rate must be a valid number.")
      .min(1, "Interest rate must be at least 1%.")
      .max(30, "Interest rate cannot exceed 30%."),
    tenureYears: z
      .number({ error: "Please enter loan tenure." })
      .finite("Loan tenure must be a valid number.")
      .min(0.08, "Minimum loan tenure is 1 month.")
      .max(50, "Maximum loan tenure is 50 years."),
    monthlyEmiBudget: z
      .number({ error: "Please enter a monthly EMI." })
      .finite("Monthly EMI must be a valid number.")
      .min(100, "Minimum monthly EMI is ₹100.")
      .max(50_000_000, "Maximum monthly EMI is ₹5,00,00,000."),
    prepaymentEnabled: z.boolean().optional(),
    annualPrepayment: z
      .number({ error: "Please enter a valid annual prepayment." })
      .finite("Annual prepayment must be a valid number.")
      .min(0, "Annual prepayment cannot be negative.")
      .max(5_000_000, "Annual prepayment cannot exceed ₹50,00,000.")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.prepaymentEnabled) {
      const amt = data.annualPrepayment;
      if (typeof amt !== "number" || !Number.isFinite(amt) || amt < 0) {
        ctx.addIssue({
          code: "custom",
          path: ["annualPrepayment"],
          message: "Please enter a valid annual prepayment amount.",
        });
      }
    }
  });

export const loanPortfolioSchema = z.object({
  items: z.array(loanItemSchema).min(1, "At least one loan is required."),
});

export const saveLoanPlanSchema = z.object({
  planName: z
    .string()
    .trim()
    .min(1, "Please enter a loan plan name.")
    .max(80, "Plan name must be 80 characters or fewer."),
  items: z.array(loanItemSchema).min(1, "At least one loan is required."),
});

export type LoanFormItem = z.infer<typeof loanItemSchema>;
export type LoanPortfolioFormValues = z.infer<typeof loanPortfolioSchema>;

export interface SavedLoanPlanRecord {
  id: string;
  user_id: string;
  title: string;
  mode: "loan";
  payload: {
    items: LoanItem[];
  };
  summary_principal: number;
  summary_interest: number;
  summary_maturity: number;
  created_at: string;
  updated_at: string;
}

export function createDefaultLoanItem(
  index = 0,
  idOverride?: string
): LoanFormItem {
  const home = LOAN_PRESETS[0];
  return {
    id: idOverride ?? `loan-entry-${index + 1}`,
    name: index === 0 ? home.name : `Loan ${index + 1}`,
    driver: "tenure",
    loanAmount: home.loanAmount,
    interestRate: home.interestRate,
    tenureYears: home.tenureYears,
    monthlyEmiBudget: home.monthlyEmiBudget,
    prepaymentEnabled: false,
    annualPrepayment: 50_000,
  };
}
