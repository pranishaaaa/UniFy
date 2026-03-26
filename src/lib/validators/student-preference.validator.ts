import { DegreeType } from "@/generated/prisma/enums";
import { z } from "zod";

export const upsertStudentPreferenceSchema = z.object({
  preferredCountry: z.string().trim().min(1).max(120).optional(),
  preferredField: z.string().trim().min(1).max(120).optional(),
  preferredDegreeType: z.enum(DegreeType).optional(),
  preferredDuration: z.number().int().min(1).max(240).optional(),
  budgetMin: z.number().min(0).optional(),
  budgetMax: z.number().min(0).optional(),
});

export type UpsertStudentPreferenceDto = z.infer<
  typeof upsertStudentPreferenceSchema
>;
