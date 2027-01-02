import { DegreeType } from "@/generated/prisma/enums";
import { z } from "zod";

/** Leaving a value out keeps what is saved. Null clears it. */
export const upsertStudentPreferenceSchema = z.object({
  preferredCountry: z.string().trim().min(1).max(120).nullish(),
  preferredField: z.string().trim().min(1).max(120).nullish(),
  preferredDegreeType: z.enum(DegreeType).nullish(),
  preferredDuration: z.number().int().min(1).max(240).nullish(),
  /** Budgets are in USD per year. */
  budgetMin: z.number().min(0).nullish(),
  budgetMax: z.number().min(0).nullish(),
});

export type UpsertStudentPreferenceDto = z.infer<
  typeof upsertStudentPreferenceSchema
>;
