import { DegreeType } from "@/generated/prisma/enums";
import { searchFiltersSchema } from "@/lib/validators/search.validator";
import { z } from "zod";

export const recommendationRequestSchema = z.object({
  studentId: z.uuid().optional(),
  topN: z.number().int().min(1).max(50).default(10),
  filters: searchFiltersSchema.optional(),
});

const matchedCourseSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  degreeType: z.enum(DegreeType),
  field: z.string().nullable(),
});

/** Null when the list isn't personalized: a match score would be untrue. */
const scoreSchema = z.number().min(0).max(1).nullable();

/** What the AI service returns from /api/recommendations. */
export const recommendationsResponseSchema = z.object({
  recommendations: z.array(
    z.object({
      universityId: z.uuid(),
      name: z.string(),
      location: z.string(),
      score: scoreSchema,
      reason: z.string(),
      contentScore: scoreSchema,
      collabScore: scoreSchema,
      matchedCourses: z.array(matchedCourseSchema),
    }),
  ),
  personalized: z.boolean(),
  modelVersion: z.string(),
});

/** What the AI service returns from /api/search. */
export const aiSearchResponseSchema = z.object({
  query: z.string(),
  results: z.array(
    z.object({
      type: z.enum(["university", "course"]),
      id: z.uuid(),
      name: z.string(),
      location: z.string(),
      universityId: z.uuid(),
      score: z.number(),
      matchedCourses: z.array(matchedCourseSchema),
    }),
  ),
  modelVersion: z.string(),
});

export type RecommendationsDto = z.infer<typeof recommendationsResponseSchema>;
export type AiSearchResultDto = z.infer<
  typeof aiSearchResponseSchema
>["results"][number];
export type MatchedCourseDto = z.infer<typeof matchedCourseSchema>;
