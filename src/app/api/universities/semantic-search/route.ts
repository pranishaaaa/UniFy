import { Role, SearchMode } from "@/generated/prisma/enums";
import { tryGetAuthUser } from "@/lib/auth/rbac";
import { aiErrorResponse, fastApiRequest } from "@/lib/fastapi";
import {
  aiSearchResponseSchema,
  type AiSearchResultDto,
} from "@/lib/validators/recommendation.validator";
import { semanticSearchQuerySchema } from "@/lib/validators/search.validator";
import { SearchHistoryRepository } from "@/repositories/search-history.repository";
import { UniversityRepository } from "@/repositories/university.repository";
import { after, NextRequest, NextResponse } from "next/server";

/**
 * Turns ranked ids into the universities the page renders, best match first.
 * A course counts towards the university that teaches it.
 */
async function toUniversities(results: AiSearchResultDto[]) {
  const universities = await UniversityRepository.getListedByIds([
    ...new Set(results.map((result) => result.universityId)),
  ]);
  const byId = new Map(
    universities.map((university) => [university.id, university]),
  );

  return results.flatMap(({ universityId, score, matchedCourses }) => {
    const university = byId.get(universityId);
    // Gone from the catalog since the AI service last read it, or ranked already.
    if (!university || !byId.delete(universityId)) return [];
    return { ...university, score, matchedCourses };
  });
}

export async function GET(request: NextRequest) {
  const parsed = semanticSearchQuerySchema.safeParse(
    Object.fromEntries(
      [...request.nextUrl.searchParams].filter(([, value]) => value !== ""),
    ),
  );
  if (!parsed.success) {
    const [issue] = parsed.error.issues;
    return NextResponse.json(
      {
        message:
          issue.code === "invalid_type"
            ? `Missing or invalid "${issue.path.join(".")}"`
            : issue.message,
      },
      { status: 400 },
    );
  }

  const { q, limit, searchType, ...filters } = parsed.data;

  try {
    const { results } = await fastApiRequest({
      path: "/api/search",
      method: "POST",
      body: { query: q, searchType, topN: limit, filters },
      responseSchema: aiSearchResponseSchema,
    });
    const universities = await toUniversities(results);

    const user = tryGetAuthUser(request);
    if (user?.role === Role.Student) {
      after(async () => {
        try {
          await SearchHistoryRepository.record(user.userId, {
            mode: SearchMode.Semantic,
            query: q,
            country: filters.country ?? null,
            degreeType: filters.degreeType ?? null,
            field: filters.field ?? null,
            resultCount: universities.length,
          });
        } catch (error) {
          console.error("Could not record a semantic search:", error);
        }
      });
    }

    return NextResponse.json(
      { query: q, results: universities },
      { status: 200 },
    );
  } catch (error) {
    return aiErrorResponse(error, {
      unavailable: "Describe search is unavailable right now.",
    });
  }
}
