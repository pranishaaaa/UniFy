import { apiFetch } from "@/lib/api";
import {
  recommendationsResponseSchema,
  type RecommendationsDto,
} from "@/lib/validators/recommendation.validator";
import type { SearchFiltersDto } from "@/lib/validators/search.validator";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";

export type RecommendedUniversity = ReadUniversityDto & {
  recommendationScore?: number;
  recommendationReason: string;
};

export async function fetchRecommendations(
  topN: number,
  filters?: SearchFiltersDto,
): Promise<RecommendationsDto> {
  return recommendationsResponseSchema.parse(
    await apiFetch<unknown>("/api/recommendations", {
      method: "POST",
      body: JSON.stringify({ topN, filters }),
    }),
  );
}

/** Joins the ranked ids with the loaded universities, keeping the ranking. */
export function toRecommendedUniversities(
  data: RecommendationsDto | undefined,
  universities: ReadUniversityDto[],
): RecommendedUniversity[] {
  if (!data) return [];

  const byId = new Map(
    universities.map((university) => [university.id, university]),
  );

  return data.recommendations.flatMap(({ universityId, score, reason }) => {
    const university = byId.get(universityId);
    if (!university) return [];
    return {
      ...university,
      recommendationScore: score ?? undefined,
      recommendationReason: reason,
    };
  });
}
