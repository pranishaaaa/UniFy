import { DegreeType } from "@/generated/prisma/enums";
import { COURSE_FIELDS } from "@/lib/course-fields";
import { z } from "zod";

export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 300;

const countrySchema = z.string().trim().min(1).max(120);

/** The filters the AI service accepts on both of its endpoints. */
export const searchFiltersSchema = z.object({
  country: countrySchema.optional(),
  degreeType: z.enum(DegreeType).optional(),
  field: z.enum(COURSE_FIELDS).optional(),
  /** Highest tuition, in USD per year. */
  maxTuitionUsd: z.number().nonnegative().optional(),
});

export const semanticSearchQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(
      MIN_QUERY_LENGTH,
      `Search query must be at least ${MIN_QUERY_LENGTH} characters`,
    )
    .max(
      MAX_QUERY_LENGTH,
      `Search query must be at most ${MAX_QUERY_LENGTH} characters`,
    ),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  searchType: z
    .enum(["both", "universities", "courses"])
    .default("universities"),
  ...searchFiltersSchema.omit({ maxTuitionUsd: true }).shape,
});

/** A keyword search or filter change reported by the browser. */
export const recordSearchSchema = z
  .object({
    query: z.string().trim().max(MAX_QUERY_LENGTH).nullish(),
    country: countrySchema.nullish(),
    degreeType: z.enum(DegreeType).nullish(),
    field: z.enum(COURSE_FIELDS).nullish(),
    resultCount: z.number().int().nonnegative().max(2_147_483_647).nullish(),
  })
  .transform((data) => ({
    // One letter says nothing about what somebody is looking for.
    query:
      data.query && data.query.length >= MIN_QUERY_LENGTH ? data.query : null,
    country: data.country ?? null,
    degreeType: data.degreeType ?? null,
    field: data.field ?? null,
    resultCount: data.resultCount ?? null,
  }))
  .refine(
    (data) => data.query || data.country || data.degreeType || data.field,
    {
      error: `Enter at least ${MIN_QUERY_LENGTH} characters or choose a filter`,
    },
  );

export type SearchFiltersDto = z.infer<typeof searchFiltersSchema>;
export type RecordSearchDto = z.infer<typeof recordSearchSchema>;
