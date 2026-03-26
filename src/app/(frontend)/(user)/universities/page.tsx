"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { UniversityCard } from "@/components/cards/university-card";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api";

type University = {
  id: string;
  name: string;
  description: string | null;
  location: string;
  photos: string[];
};

type Course = {
  id: string;
  universityId: string;
};

type Favorite = {
  id: string;
  universityId: string;
};

type UserProfile = {
  id: string;
  role: "Student" | "University" | "Admin";
};

type StudentPreference = {
  preferredCountry: string | null;
  preferredField: string | null;
};

type SearchMode = "normal" | "semantic";

type RecommendationMeta = {
  score?: number;
  reason?: string;
};

const PAGE_SIZE = 9;
const TOP_SECTION_SIZE = 6;

function normalizeUniversityArray(payload: unknown): University[] {
  if (Array.isArray(payload)) {
    return payload as University[];
  }

  if (
    typeof payload === "object" &&
    payload !== null &&
    "results" in payload &&
    Array.isArray((payload as { results: unknown }).results)
  ) {
    return (payload as { results: University[] }).results;
  }

  return [];
}

function normalizeRecommendationArray(payload: unknown): unknown[] {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (typeof payload !== "object" || payload === null) {
    return [];
  }

  const objectPayload = payload as Record<string, unknown>;
  const candidateKeys = ["recommendations", "results", "data", "items"];

  for (const key of candidateKeys) {
    if (Array.isArray(objectPayload[key])) {
      return objectPayload[key] as unknown[];
    }
  }

  return [];
}

function extractRecommendationData(
  payload: unknown,
  universityIds: Set<string>,
  courseUniversityById: Record<string, string>,
): { ids: string[]; metaByUniversityId: Record<string, RecommendationMeta> } {
  const seen = new Set<string>();
  const metaByUniversityId: Record<string, RecommendationMeta> = {};

  for (const item of normalizeRecommendationArray(payload)) {
    if (typeof item !== "object" || item === null) {
      continue;
    }

    const row = item as Record<string, unknown>;

    const scoreCandidate =
      (typeof row.score === "number" && row.score) ||
      (typeof row.matchScore === "number" && row.matchScore) ||
      (typeof row.match_score === "number" && row.match_score) ||
      (typeof row.similarity === "number" && row.similarity) ||
      undefined;

    const reasonCandidate =
      (typeof row.reason === "string" && row.reason) ||
      (typeof row.explanation === "string" && row.explanation) ||
      (Array.isArray(row.reasons)
        ? row.reasons
            .filter((value): value is string => typeof value === "string")
            .join(", ")
        : undefined) ||
      undefined;
    const directUniversityId =
      (typeof row.universityId === "string" && row.universityId) ||
      (typeof row.university_id === "string" && row.university_id) ||
      (typeof row.id === "string" && universityIds.has(row.id)
        ? row.id
        : null) ||
      (typeof row.university === "object" &&
      row.university !== null &&
      typeof (row.university as Record<string, unknown>).id === "string"
        ? ((row.university as Record<string, unknown>).id as string)
        : null);

    if (directUniversityId && universityIds.has(directUniversityId)) {
      seen.add(directUniversityId);

      if (scoreCandidate !== undefined || reasonCandidate !== undefined) {
        metaByUniversityId[directUniversityId] = {
          score: scoreCandidate,
          reason: reasonCandidate,
        };
      }

      continue;
    }

    const courseId =
      (typeof row.courseId === "string" && row.courseId) ||
      (typeof row.course_id === "string" && row.course_id) ||
      null;

    if (courseId) {
      const mappedUniversityId = courseUniversityById[courseId];
      if (mappedUniversityId) {
        seen.add(mappedUniversityId);

        if (scoreCandidate !== undefined || reasonCandidate !== undefined) {
          metaByUniversityId[mappedUniversityId] = {
            score: scoreCandidate,
            reason: reasonCandidate,
          };
        }
      }
    }
  }

  return {
    ids: Array.from(seen),
    metaByUniversityId,
  };
}

function matchesUniversityFilters(
  university: University,
  query: string,
  country: string,
): boolean {
  const loweredQuery = query.toLowerCase();
  const matchesQuery =
    university.name.toLowerCase().includes(loweredQuery) ||
    university.location.toLowerCase().includes(loweredQuery) ||
    (university.description ?? "").toLowerCase().includes(loweredQuery);

  const selectedCountry = country.toLowerCase();
  const matchesCountry =
    country === "all" ||
    university.location.toLowerCase().includes(selectedCountry);

  return matchesQuery && matchesCountry;
}

export default function UniversitiesBrowsePage() {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");
  const [searchMode, setSearchMode] = useState<SearchMode>("normal");
  const [universities, setUniversities] = useState<University[]>([]);
  const [semanticUniversities, setSemanticUniversities] = useState<
    University[]
  >([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [recommendedUniversityIds, setRecommendedUniversityIds] = useState<
    string[]
  >([]);
  const [
    recommendationMetaByUniversityId,
    setRecommendationMetaByUniversityId,
  ] = useState<Record<string, RecommendationMeta>>({});
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSemanticLoading, setIsSemanticLoading] = useState(false);
  const [isRecommendationLoading, setIsRecommendationLoading] = useState(false);
  const [canUsePersonalizedActions, setCanUsePersonalizedActions] =
    useState(false);
  const [canManagePreferences, setCanManagePreferences] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const [universitiesData, coursesData] = await Promise.all([
          apiFetch<University[]>("/api/universities"),
          apiFetch<Course[]>("/api/courses"),
        ]);

        setUniversities(universitiesData);
        setCourses(coursesData);

        const profileResponse = await fetch("/api/auth/profile", {
          credentials: "include",
        });

        if (profileResponse.ok) {
          const profilePayload = (await profileResponse.json()) as
            | UserProfile
            | { user?: UserProfile };
          const user =
            typeof profilePayload === "object" &&
            profilePayload !== null &&
            "user" in profilePayload
              ? profilePayload.user
              : (profilePayload as UserProfile);

          if (user) {
            setCanUsePersonalizedActions(true);
            setCanManagePreferences(user.role === "Student");

            const [favoritesData] = await Promise.all([
              apiFetch<Favorite[]>("/api/favorites"),
            ]);
            setFavorites(favoritesData);

            if (user.role === "Student") {
              setIsRecommendationLoading(true);
              try {
                const recommendationPayload = await apiFetch<unknown>(
                  "/api/recommendations",
                  {
                    method: "POST",
                    body: JSON.stringify({ topN: TOP_SECTION_SIZE }),
                  },
                );

                const courseUniversityById = coursesData.reduce<
                  Record<string, string>
                >((acc, course) => {
                  acc[course.id] = course.universityId;
                  return acc;
                }, {});

                const recommendationData = extractRecommendationData(
                  recommendationPayload,
                  new Set(universitiesData.map((uni) => uni.id)),
                  courseUniversityById,
                );

                setRecommendedUniversityIds(recommendationData.ids);
                setRecommendationMetaByUniversityId(
                  recommendationData.metaByUniversityId,
                );
              } catch (recommendationError) {
                setError(
                  recommendationError instanceof Error
                    ? recommendationError.message
                    : "Failed to load recommendations",
                );
              } finally {
                setIsRecommendationLoading(false);
              }
            }
          }
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load universities",
        );
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, []);

  useEffect(() => {
    const runSemanticSearch = async () => {
      if (searchMode !== "semantic") return;
      if (query.trim().length < 2) {
        setSemanticUniversities([]);
        return;
      }

      setIsSemanticLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({ q: query.trim() });
        if (country !== "all") {
          params.set("country", country);
        }

        const response = await apiFetch<unknown>(
          `/api/universities/semantic-search?${params.toString()}`,
        );
        setSemanticUniversities(normalizeUniversityArray(response));
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to run semantic search",
        );
      } finally {
        setIsSemanticLoading(false);
      }
    };

    void runSemanticSearch();
  }, [searchMode, query, country]);

  useEffect(() => {
    setPage(1);
  }, [query, country, searchMode]);

  const coursesCountByUniversity = useMemo(() => {
    return courses.reduce<Record<string, number>>((acc, course) => {
      acc[course.universityId] = (acc[course.universityId] ?? 0) + 1;
      return acc;
    }, {});
  }, [courses]);

  const universityById = useMemo(() => {
    return universities.reduce<Record<string, University>>(
      (acc, university) => {
        acc[university.id] = university;
        return acc;
      },
      {},
    );
  }, [universities]);

  const favoriteIdByUniversity = useMemo(() => {
    return favorites.reduce<Record<string, string>>((acc, favorite) => {
      acc[favorite.universityId] = favorite.id;
      return acc;
    }, {});
  }, [favorites]);

  const countries = useMemo(() => {
    return Array.from(
      new Set(
        universities
          .map((uni) => uni.location.split(",").at(-1)?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    ).sort();
  }, [universities]);

  const filteredNormal = useMemo(
    () =>
      universities.filter((uni) =>
        matchesUniversityFilters(uni, query, country),
      ),
    [country, query, universities],
  );

  const filtered =
    searchMode === "semantic" ? semanticUniversities : filteredNormal;

  const recommendedUniversities = useMemo(() => {
    return recommendedUniversityIds
      .map((id) => universityById[id])
      .filter((uni): uni is University => Boolean(uni))
      .filter((uni) => matchesUniversityFilters(uni, query, country))
      .slice(0, TOP_SECTION_SIZE);
  }, [recommendedUniversityIds, universityById, query, country]);

  const recommendedIdSet = useMemo(
    () => new Set(recommendedUniversities.map((uni) => uni.id)),
    [recommendedUniversities],
  );

  const hotPicks = useMemo(() => {
    const pool = [...filtered]
      .filter((uni) => !recommendedIdSet.has(uni.id))
      .sort(
        (a, b) =>
          (coursesCountByUniversity[b.id] ?? 0) -
          (coursesCountByUniversity[a.id] ?? 0),
      );

    return pool.slice(0, TOP_SECTION_SIZE);
  }, [filtered, recommendedIdSet, coursesCountByUniversity]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginatedUniversities = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  const handleToggleFavorite = async (universityId: string) => {
    if (!canUsePersonalizedActions) {
      setError("Login is required to save favorites.");
      return;
    }

    const existingFavoriteId = favoriteIdByUniversity[universityId];

    try {
      if (existingFavoriteId) {
        await apiFetch(`/api/favorites/${existingFavoriteId}`, {
          method: "DELETE",
        });
        setFavorites((prev) =>
          prev.filter((favorite) => favorite.id !== existingFavoriteId),
        );
        return;
      }

      const created = await apiFetch<Favorite>("/api/favorites", {
        method: "POST",
        body: JSON.stringify({ universityId }),
      });

      setFavorites((prev) => [created, ...prev]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update favorites",
      );
    }
  };

  const handleSavePreferences = async () => {
    if (!canManagePreferences) {
      setError("Login as a student to save preferences.");
      return;
    }

    try {
      setError(null);
      await apiFetch("/api/student-preferences", {
        method: "PUT",
        body: JSON.stringify({
          preferredCountry: country === "all" ? undefined : country,
          preferredField: query.trim() || undefined,
        }),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save preferences",
      );
    }
  };

  const handleLoadPreferences = async () => {
    if (!canManagePreferences) {
      setError("Login as a student to load saved preferences.");
      return;
    }

    try {
      setError(null);
      const preference = await apiFetch<StudentPreference | null>(
        "/api/student-preferences",
      );

      if (!preference) {
        setError("No saved preferences found.");
        return;
      }

      setCountry(preference.preferredCountry?.toLowerCase() ?? "all");
      setQuery(preference.preferredField ?? "");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load preferences",
      );
    }
  };

  const handleToggleCompare = (universityId: string) => {
    setSelectedForCompare((prev) => {
      if (prev.includes(universityId)) {
        return prev.filter((id) => id !== universityId);
      }

      if (prev.length >= 3) {
        return prev;
      }

      return [...prev, universityId];
    });
  };

  const compareHref = `/universities/compare?ids=${selectedForCompare.join(",")}`;

  const renderUniversityCard = (
    university: University,
    source: "recommended" | "default" = "default",
  ) => (
    <UniversityCard
      key={university.id}
      university={{
        id: university.id,
        name: university.name,
        location: university.location,
        photos: university.photos,
        description: university.description,
        coursesCount: coursesCountByUniversity[university.id] ?? 0,
        isFavorite: Boolean(favoriteIdByUniversity[university.id]),
        onToggleFavorite: canUsePersonalizedActions
          ? handleToggleFavorite
          : undefined,
        isSelectedForCompare: selectedForCompare.includes(university.id),
        onToggleCompare: handleToggleCompare,
        recommendationScore:
          source === "recommended"
            ? recommendationMetaByUniversityId[university.id]?.score
            : undefined,
        recommendationReason:
          source === "recommended"
            ? recommendationMetaByUniversityId[university.id]?.reason
            : undefined,
      }}
    />
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
      <section className="relative overflow-hidden rounded-3xl border border-border/70 bg-linear-to-br from-primary/10 via-background to-accent/10 p-6 md:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full bg-accent/15 blur-3xl" />
        <div className="relative">
          <PageHeader
            title="Discover Universities"
            subtitle="Recommendations, hot picks, and a full searchable directory in one place."
            badge={
              <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                {filtered.length} matches ({searchMode})
              </span>
            }
            actions={
              selectedForCompare.length >= 2 ? (
                <Button asChild>
                  <Link href={compareHref}>
                    Compare Selected ({selectedForCompare.length})
                  </Link>
                </Button>
              ) : (
                <Button disabled>
                  Compare Selected ({selectedForCompare.length})
                </Button>
              )
            }
          />
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
        <h2 className="text-base font-semibold tracking-tight">
          Search and Filters
        </h2>
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto]">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              searchMode === "semantic"
                ? "Describe your ideal university..."
                : "University, city, keyword..."
            }
          />
          <select
            className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            <option value="all">All countries</option>
            {countries.map((item) => (
              <option key={item} value={item.toLowerCase()}>
                {item}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={searchMode === "normal" ? "default" : "outline"}
              onClick={() => setSearchMode("normal")}
            >
              Normal
            </Button>
            <Button
              variant={searchMode === "semantic" ? "default" : "outline"}
              onClick={() => setSearchMode("semantic")}
            >
              Semantic
            </Button>
          </div>
          {canManagePreferences ? (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={handleLoadPreferences}>
                Load Saved
              </Button>
              <Button onClick={handleSavePreferences}>Save Filters</Button>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground self-center">
              Login as a student to save and reuse preferences.
            </p>
          )}
        </div>
      </section>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={`loading-card-${index}`}
              className="h-72 animate-pulse rounded-2xl border border-border bg-muted/60"
            />
          ))}
        </div>
      ) : null}
      {isSemanticLoading ? (
        <p className="rounded-lg border border-border/70 bg-card px-3 py-2 text-sm text-muted-foreground">
          Running semantic search...
        </p>
      ) : null}

      <section className="space-y-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Recommended For You</h2>
          {!canManagePreferences ? (
            <span className="text-xs text-muted-foreground">
              Student login required for personalized recommendations.
            </span>
          ) : null}
        </div>

        {isRecommendationLoading ? (
          <p className="text-sm text-muted-foreground">
            Loading recommendations...
          </p>
        ) : null}

        {!isRecommendationLoading &&
        canManagePreferences &&
        recommendedUniversities.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No recommendations found for the current filters yet.
          </p>
        ) : null}

        {recommendedUniversities.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {recommendedUniversities.map((university) =>
              renderUniversityCard(university, "recommended"),
            )}
          </div>
        ) : null}
      </section>

      <section
        id="all-universities"
        className="space-y-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm"
      >
        <h2 className="text-xl font-semibold">Hot Picks</h2>
        {hotPicks.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hot picks available for the current filters.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {hotPicks.map((university) => renderUniversityCard(university))}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">All Universities</h2>
          <span className="text-xs text-muted-foreground">
            Page {page} of {totalPages}
          </span>
        </div>

        {paginatedUniversities.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No universities match your filters.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {paginatedUniversities.map((university) =>
              renderUniversityCard(university),
            )}
          </div>
        )}

        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={page <= 1}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={page >= totalPages}
          >
            Next
          </Button>
        </div>
      </section>
    </div>
  );
}
