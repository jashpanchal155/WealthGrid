import { z } from "zod";
import {
  FREQUENCY_OPTIONS,
  INTEREST_TYPES,
  type FrequencyOption,
  type InterestType,
} from "@/lib/schemas/fd-schema";

export const ALLOCATION_MODES = ["equal", "custom"] as const;
export const STAGGER_INTERVALS = [0.5, 1, 2] as const;

export type AllocationMode = (typeof ALLOCATION_MODES)[number];
export type StaggerInterval = (typeof STAGGER_INTERVALS)[number];

export const STAGGER_INTERVAL_LABELS: Record<string, string> = {
  "0.5": "Every 6 Months",
  "1": "Every 1 Year",
  "2": "Every 2 Years",
};

export const ladderRungConfigSchema = z.object({
  rungNumber: z.number().int().min(1),
  tenureYears: z
    .number({ error: "Please enter rung tenure." })
    .finite("Tenure must be a valid number.")
    .gt(0, "Tenure must be greater than 0.")
    .max(50, "Tenure cannot exceed 50 years."),
  annualRate: z
    .number({ error: "Please enter interest rate." })
    .finite("Rate must be a valid number.")
    .gt(0, "Rate must be greater than 0%.")
    .max(50, "Rate cannot exceed 50%."),
  customAmount: z.number().finite().optional(),
});

export const fdLadderSchema = z
  .object({
    totalInvestment: z
      .number({ error: "Please enter total investment amount." })
      .finite("Total investment must be a valid number.")
      .min(1000, "Minimum total investment for an FD ladder is ₹1,000.")
      .max(
        1_000_000_000,
        "Maximum total investment is ₹1,00,00,00,000 (₹100 Cr)."
      ),
    numberOfRungs: z
      .number({ error: "Please select number of rungs." })
      .int("Number of rungs must be a whole number.")
      .min(2, "An FD ladder requires at least 2 rungs.")
      .max(10, "Maximum supported ladder rungs is 10."),
    staggerIntervalYears: z.union([z.literal(0.5), z.literal(1), z.literal(2)], {
      error: "Maturity spacing must be 0.5, 1, or 2 years.",
    }),
    allocationMode: z.enum(ALLOCATION_MODES),
    interestType: z.enum(INTEREST_TYPES),
    compoundingFrequency: z.enum(FREQUENCY_OPTIONS),
    reinvestOnMaturity: z.boolean(),
    rungs: z
      .array(ladderRungConfigSchema)
      .min(2, "At least 2 rungs are required.")
      .max(10, "Maximum 10 rungs allowed."),
  })
  .superRefine((data, ctx) => {
    if (data.rungs.length !== data.numberOfRungs) {
      ctx.addIssue({
        code: "custom",
        path: ["rungs"],
        message: "Rung list must match the selected number of rungs.",
      });
    }

    if (data.allocationMode === "custom") {
      let customSum = 0;

      data.rungs.forEach((rung, idx) => {
        const amt = rung.customAmount;
        if (typeof amt !== "number" || !Number.isFinite(amt) || amt < 100) {
          ctx.addIssue({
            code: "custom",
            path: ["rungs", idx, "customAmount"],
            message: "Each custom rung must be at least ₹100.",
          });
        } else {
          customSum += amt;
        }
      });

      if (
        Number.isFinite(data.totalInvestment) &&
        Math.abs(customSum - data.totalInvestment) > 1
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["rungs"],
          message: `Custom rung amounts total ₹${customSum.toLocaleString("en-IN")} and must match Total Investment (₹${data.totalInvestment.toLocaleString("en-IN")}) within ₹1.`,
        });
      }
    }
  });

export type LadderRungConfig = z.infer<typeof ladderRungConfigSchema>;
export type FDLadderInput = z.infer<typeof fdLadderSchema>;

/**
 * Returns realistic Indian bank FD slab rates based on tenure in years.
 */
export function getSuggestedIndianFDRate(tenureYears: number): number {
  if (tenureYears <= 0.5) return 6.25;
  if (tenureYears <= 1) return 6.8;
  if (tenureYears <= 2) return 7.0;
  if (tenureYears <= 4) return 7.25;
  return 7.5;
}

/**
 * Generates default rung configurations for a given rung count and spacing.
 */
export function buildDefaultRungs(
  numberOfRungs: number,
  staggerIntervalYears: StaggerInterval,
  totalInvestment = 500000,
  existingRungs?: LadderRungConfig[]
): LadderRungConfig[] {
  const safeInvestment =
    Number.isFinite(totalInvestment) && totalInvestment > 0
      ? totalInvestment
      : 500000;
  const equalBase = Math.floor((safeInvestment / numberOfRungs) * 100) / 100;

  return Array.from({ length: numberOfRungs }, (_, idx) => {
    const rungNumber = idx + 1;
    const tenureYears = Number(
      (rungNumber * staggerIntervalYears).toFixed(2)
    );
    const existing = existingRungs?.[idx];
    const isLast = idx === numberOfRungs - 1;
    const defaultCustom = isLast
      ? Number(
          (safeInvestment - equalBase * (numberOfRungs - 1)).toFixed(2)
        )
      : equalBase;

    return {
      rungNumber,
      tenureYears,
      annualRate: existing
        ? existing.annualRate
        : getSuggestedIndianFDRate(tenureYears),
      customAmount:
        existing && typeof existing.customAmount === "number"
          ? existing.customAmount
          : defaultCustom,
    };
  });
}

export function createDefaultLadderInput(): FDLadderInput {
  const numberOfRungs = 5;
  const staggerIntervalYears: StaggerInterval = 1;
  const totalInvestment = 500000;

  return {
    totalInvestment,
    numberOfRungs,
    staggerIntervalYears,
    allocationMode: "equal",
    interestType: "cumulative" as InterestType,
    compoundingFrequency: "quarterly" as FrequencyOption,
    reinvestOnMaturity: false,
    rungs: buildDefaultRungs(
      numberOfRungs,
      staggerIntervalYears,
      totalInvestment
    ),
  };
}
