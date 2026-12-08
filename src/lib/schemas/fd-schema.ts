import { z } from "zod";

export const DURATION_UNITS = ["years", "months"] as const;
export const INTEREST_TYPES = ["cumulative", "non-cumulative"] as const;
export const FREQUENCY_OPTIONS = [
  "monthly",
  "quarterly",
  "half-yearly",
  "annually",
] as const;

export type DurationUnit = (typeof DURATION_UNITS)[number];
export type InterestType = (typeof INTEREST_TYPES)[number];
export type FrequencyOption = (typeof FREQUENCY_OPTIONS)[number];

export const FREQUENCY_LABELS: Record<FrequencyOption, string> = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  "half-yearly": "Half-yearly",
  annually: "Annually",
};

export const DURATION_UNIT_LABELS: Record<DurationUnit, string> = {
  years: "Years",
  months: "Months",
};

export const fdEntrySchema = z
  .object({
    id: z.string().min(1, "FD identifier is required."),
    name: z
      .string()
      .trim()
      .max(60, "FD name must be 60 characters or fewer.")
      .optional(),
    principal: z
      .number({ error: "Please enter a principal amount." })
      .finite("Principal must be a valid number.")
      .min(100, "Minimum principal amount is ₹100.")
      .max(
        1_000_000_000,
        "Maximum principal amount is ₹1,00,00,00,000 (₹100 Cr)."
      ),
    annualRate: z
      .number({ error: "Please enter an annual interest rate." })
      .finite("Interest rate must be a valid number.")
      .gt(0, "Annual interest rate must be greater than 0%.")
      .max(50, "Annual interest rate cannot exceed 50%."),
    duration: z
      .number({ error: "Please enter an investment duration." })
      .finite("Duration must be a valid number.")
      .gt(0, "Duration must be greater than 0."),
    durationUnit: z.enum(DURATION_UNITS),
    interestType: z.enum(INTEREST_TYPES),
    compoundingFrequency: z.enum(FREQUENCY_OPTIONS),
    payoutFrequency: z.enum(FREQUENCY_OPTIONS),
  })
  .superRefine((data, ctx) => {
    if (data.durationUnit === "years" && data.duration > 50) {
      ctx.addIssue({
        code: "custom",
        path: ["duration"],
        message: "Duration cannot exceed 50 years.",
      });
    }

    if (data.durationUnit === "months" && data.duration > 600) {
      ctx.addIssue({
        code: "custom",
        path: ["duration"],
        message: "Duration cannot exceed 600 months (50 years).",
      });
    }
  });

export const independentFDFormSchema = z.object({
  fds: z.array(fdEntrySchema).min(1, "At least one Fixed Deposit is required."),
});

export type FDEntryInput = z.infer<typeof fdEntrySchema>;
export type IndependentFDFormValues = z.infer<typeof independentFDFormSchema>;

/**
 * Creates a clean default Fixed Deposit entry suitable for Indian bank FDs.
 */
export function createDefaultFDEntry(
  index = 0,
  idOverride?: string
): FDEntryInput {
  return {
    id: idOverride ?? `fd-entry-${index + 1}`,
    name: "",
    principal: 100000,
    annualRate: 7.25,
    duration: 3,
    durationUnit: "years",
    interestType: "cumulative",
    compoundingFrequency: "quarterly",
    payoutFrequency: "quarterly",
  };
}
