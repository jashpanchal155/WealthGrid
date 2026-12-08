import { z } from "zod";
import {
  independentFDFormSchema,
  type IndependentFDFormValues,
} from "@/lib/schemas/fd-schema";
import {
  fdLadderSchema,
  type FDLadderInput,
} from "@/lib/schemas/laddering-schema";

export const SAVED_PLAN_MODES = ["independent", "laddering"] as const;
export type SavedPlanMode = (typeof SAVED_PLAN_MODES)[number];

const titleSchema = z
  .string()
  .trim()
  .min(1, "Please enter a plan title.")
  .max(80, "Plan title must be 80 characters or fewer.");

const summaryFieldSchema = z.number().finite().nonnegative();

export const savePlanInputSchema = z.discriminatedUnion("mode", [
  z.object({
    title: titleSchema,
    mode: z.literal("independent"),
    payload: independentFDFormSchema,
    summary_principal: summaryFieldSchema,
    summary_interest: summaryFieldSchema,
    summary_maturity: summaryFieldSchema,
  }),
  z.object({
    title: titleSchema,
    mode: z.literal("laddering"),
    payload: fdLadderSchema,
    summary_principal: summaryFieldSchema,
    summary_interest: summaryFieldSchema,
    summary_maturity: summaryFieldSchema,
  }),
]);

export type SavePlanInput = z.infer<typeof savePlanInputSchema>;

export interface SavedPlanBase {
  id: string;
  user_id: string;
  title: string;
  summary_principal: number;
  summary_interest: number;
  summary_maturity: number;
  created_at: string;
  updated_at: string;
}

export type SavedPlanRecord =
  | (SavedPlanBase & {
      mode: "independent";
      payload: IndependentFDFormValues;
    })
  | (SavedPlanBase & {
      mode: "laddering";
      payload: FDLadderInput;
    });
