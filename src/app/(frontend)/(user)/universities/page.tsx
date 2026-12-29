"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Search,
  X,
  Zap,
} from "lucide-react";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import type { ReadFavoriteDto } from "@/lib/validators/favorite.validator";
import type { UpsertStudentPreferenceDto } from "@/lib/validators/student-preference.validator";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import type { ReadUserDto } from "@/lib/validators/user.validator";
import { UniversityCard } from "@/components/cards/university-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { apiFetch, ApiError } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

type SearchMode = "normal" | "semantic";

type RecommendationMeta = {
  score?: number;
  reason?: string;
};

const PAGE_SIZE = 9;
const TOP_SECTION_SIZE = 6;

function normalizeUniversityArray(payload: unknown): ReadUniversityDto[] {
  if (Array.isArray(payload)) {
    return payload as ReadUniversityDto[];
  }

  if (
    typeof payload === "object" &&
    payload !== null &&
    "results" in payload &&
    Array.isArray((payload as { results: unknown }).results)
  ) {
    return (payload as { results: ReadUniversityDto[] }).results;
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
  university: ReadUniversityDto,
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

async function fetchProfile(): Promise<ReadUserDto | null> {
  try {
    const payload = await apiFetch<ReadUserDto | { user?: ReadUserDto }>(
      "/api/auth/profile",
    );

    if (typeof payload === "object" && payload !== null && "user" in payload) {
      return (payload as { user?: ReadUserDto }).user ?? null;
    }

    return payload as ReadUserDto;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }

    throw error;
  }
}

function UniversitiesBrowse() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedQuery, setDebouncedQuery] = useState(initialSearch);
  const [country, setCountry] = useState(
    searchParams.get("country")?.toLowerCase() ?? "all",
  );
  const [searchMode, setSearchMode] = useState<SearchMode>("normal");
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const universitiesQuery = useQuery({
    queryKey: ["universities"],
    queryFn: () => apiFetch<ReadUniversityDto[]>("/api/universities"),
  });

  const coursesQuery = useQuery({
    queryKey: ["courses"],
    queryFn: () => apiFetch<ReadCourseDto[]>("/api/courses"),
  });

  const profileQuery = useQuery({
    queryKey: ["auth", "profile", "universities-page"],
    queryFn: fetchProfile,
    retry: false,
  });

  const universities = useMemo(
    () => universitiesQuery.data ?? [],
    [universitiesQuery.data],
  );
  const courses = useMemo(() => coursesQuery.data ?? [], [coursesQuery.data]);
  const profile = profileQuery.data;
  const canUsePersonalizedActions = Boolean(profile);
  const canManagePreferences = profile?.role === "Student";

  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    enabled: canUsePersonalizedActions,
    queryFn: () => apiFetch<ReadFavoriteDto[]>("/api/favorites"),
  });

  const semanticQuery = useQuery({
    queryKey: ["universities", "semantic", debouncedQuery.trim(), country],
    enabled: searchMode === "semantic" && debouncedQuery.trim().length >= 2,
    queryFn: () => {
      const params = new URLSearchParams({ q: debouncedQuery.trim() });
      if (country !== "all") {
        params.set("country", country);
      }

      return apiFetch<unknown>(
        `/api/universities/semantic-search?${params.toString()}`,
      );
    },
    retry: false,
  });

  const recommendationsQuery = useQuery({
    queryKey: ["recommendations", "universities-page", TOP_SECTION_SIZE],
    enabled:
      canManagePreferences && universities.length > 0 && courses.length > 0,
    queryFn: () =>
      apiFetch<unknown>("/api/recommendations", {
        method: "POST",
        body: JSON.stringify({ topN: TOP_SECTION_SIZE }),
      }),
    retry: false,
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: async (payload: {
      universityId: string;
      favoriteId?: string;
    }) => {
      if (payload.favoriteId) {
        await apiFetch(`/api/favorites/${payload.favoriteId}`, {
          method: "DELETE",
        });
        return;
      }

      await apiFetch<ReadFavoriteDto>("/api/favorites", {
        method: "POST",
        body: JSON.stringify({ universityId: payload.universityId }),
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const savePreferencesMutation = useMutation({
    mutationFn: () =>
      apiFetch("/api/student-preferences", {
        method: "PUT",
        body: JSON.stringify({
          preferredCountry: country === "all" ? undefined : country,
          preferredField: searchInput.trim() || undefined,
        }),
      }),
  });

  const loadPreferencesMutation = useMutation({
    mutationFn: () =>
      apiFetch<UpsertStudentPreferenceDto | null>("/api/student-preferences"),
  });

  const isLoading = universitiesQuery.isLoading || coursesQuery.isLoading;
  const isSemanticLoading = semanticQuery.isFetching;
  const isRecommendationLoading = recommendationsQuery.isFetching;

  const favorites = useMemo(
    () => favoritesQuery.data ?? [],
    [favoritesQuery.data],
  );
  const semanticUniversities = useMemo(
    () => normalizeUniversityArray(semanticQuery.data),
    [semanticQuery.data],
  );

  const { recommendedUniversityIds, recommendationMetaByUniversityId } =
    useMemo(() => {
      if (!recommendationsQuery.data) {
        return {
          recommendedUniversityIds: [] as string[],
          recommendationMetaByUniversityId: {} as Record<
            string,
            RecommendationMeta
          >,
        };
      }

      const recommendationData = extractRecommendationData(
        recommendationsQuery.data,
        new Set(universities.map((uni) => uni.id)),
        courses.reduce<Record<string, string>>((acc, course) => {
          acc[course.id] = course.universityId;
          return acc;
        }, {}),
      );

      return {
        recommendedUniversityIds: recommendationData.ids,
        recommendationMetaByUniversityId: recommendationData.metaByUniversityId,
      };
    }, [courses, recommendationsQuery.data, universities]);

  const coursesCountByUniversity = useMemo(() => {
    return courses.reduce<Record<string, number>>((acc, course) => {
      acc[course.universityId] = (acc[course.universityId] ?? 0) + 1;
      return acc;
    }, {});
  }, [courses]);

  const universityById = useMemo(() => {
    return universities.reduce<Record<string, ReadUniversityDto>>(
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
        matchesUniversityFilters(uni, debouncedQuery, country),
      ),
    [country, debouncedQuery, universities],
  );

  const filtered =
    searchMode === "semantic" ? semanticUniversities : filteredNormal;

  const recommendedUniversities = useMemo(() => {
    return recommendedUniversityIds
      .map((id) => universityById[id])
      .filter((uni): uni is ReadUniversityDto => Boolean(uni))
      .filter((uni) => matchesUniversityFilters(uni, debouncedQuery, country))
      .slice(0, TOP_SECTION_SIZE);
  }, [recommendedUniversityIds, universityById, debouncedQuery, country]);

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

  const pageNumbers = useMemo((): (number | "ellipsis")[] => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | "ellipsis")[] = [1];
    const left = Math.max(2, page - 1);
    const right = Math.min(totalPages - 1, page + 1);
    if (left > 2) pages.push("ellipsis");
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages - 1) pages.push("ellipsis");
    if (totalPages > 1) pages.push(totalPages);
    return pages;
  }, [page, totalPages]);

  const handleToggleFavorite = async (universityId: string) => {
    if (!canUsePersonalizedActions) {
      setActionError("Login is required to save favorites.");
      return;
    }

    const existingFavoriteId = favoriteIdByUniversity[universityId];

    try {
      setActionError(null);
      await toggleFavoriteMutation.mutateAsync({
        universityId,
        favoriteId: existingFavoriteId,
      });
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update favorites",
      );
    }
  };

  const handleSavePreferences = async () => {
    if (!canManagePreferences) {
      setActionError("Login as a student to save preferences.");
      return;
    }

    try {
      setActionError(null);
      await savePreferencesMutation.mutateAsync();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to save preferences",
      );
    }
  };

  const handleLoadPreferences = async () => {
    if (!canManagePreferences) {
      setActionError("Login as a student to load saved preferences.");
      return;
    }

    try {
      setActionError(null);
      const preference = await loadPreferencesMutation.mutateAsync();

      if (!preference) {
        setActionError("No saved preferences found.");
        return;
      }

      setCountry(preference.preferredCountry?.toLowerCase() ?? "all");
      setSearchInput(preference.preferredField ?? "");
      setDebouncedQuery(preference.preferredField ?? "");
    } catch (err) {
      setActionError(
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

  const isFiltering = Boolean(debouncedQuery.trim()) || country !== "all";

  const compareHref = `/universities/compare?ids=${selectedForCompare.join(",")}`;

  const queryError =
    (universitiesQuery.error as Error | null) ??
    (coursesQuery.error as Error | null) ??
    (semanticQuery.error as Error | null) ??
    (recommendationsQuery.error as Error | null) ??
    (favoritesQuery.error as Error | null);

  const error = actionError ?? queryError?.message ?? null;

  const renderUniversityCard = (
    university: ReadUniversityDto,
    source: "recommended" | "default" = "default",
  ) => (
    <motion.div key={university.id} variants={fadeInUp}>
      <UniversityCard
        university={{
          ...university,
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
    </motion.div>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title="Discover universities"
        subtitle={
          isLoading
            ? "Loading the directory…"
            : `${filtered.length.toLocaleString()} ${filtered.length === 1 ? "university" : "universities"}${isFiltering ? " found" : " to browse"}`
        }
      />

      <section aria-label="Search and filters">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => {
                setPage(1);
                setSearchInput(e.target.value);
              }}
              placeholder={
                searchMode === "semantic"
                  ? "e.g. small, research-led, near the coast"
                  : "University or location"
              }
              className="pl-10"
            />
          </div>

          <Select
            value={country}
            onValueChange={(val) => {
              setPage(1);
              setCountry(val);
            }}
          >
            <SelectTrigger className="w-full lg:w-52" aria-label="Country">
              <Globe className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
              <SelectValue placeholder="All countries" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All countries</SelectItem>
              {countries.map((item) => (
                <SelectItem key={item} value={item.toLowerCase()}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex h-11 rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setSearchMode("normal");
              }}
              className={cn(
                "flex items-center gap-1.5 flex-1 justify-center rounded-md px-3 text-sm font-medium transition-colors",
                searchMode === "normal"
                  ? "bg-card text-foreground shadow-xs dark:bg-secondary-700"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Search className="size-3.5" />
              Keyword
            </button>
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setSearchMode("semantic");
              }}
              className={cn(
                "flex items-center gap-1.5 flex-1 justify-center rounded-md px-3 text-sm font-medium transition-colors",
                searchMode === "semantic"
                  ? "bg-card text-foreground shadow-xs dark:bg-secondary-700"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Zap className="size-3.5" />
              Describe
            </button>
          </div>

          {canManagePreferences ? (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLoadPreferences}
                className="h-11"
              >
                Load saved
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSavePreferences}
                className="h-11"
              >
                Save filters
              </Button>
            </div>
          ) : null}
        </div>
      </section>

      {/* ─── Errors ─── */}
      <AnimatePresence>
        {error ? (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive"
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>

      {/* ─── Loading skeleton ─── */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={`skel-${i}`} className="h-52 rounded-xl" />
          ))}
        </div>
      ) : null}

      {/* Semantic loading indicator */}
      <AnimatePresence>
        {isSemanticLoading ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3"
          >
            <div className="flex gap-1">
              <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
              <span className="size-1.5 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
            </div>
            <span className="text-sm text-muted-foreground">
              Looking for universities that match your description…
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ─── Recommended ─── */}
      {!isLoading &&
      canManagePreferences &&
      (isRecommendationLoading || recommendedUniversities.length > 0) ? (
        <section aria-labelledby="recommended-heading" className="space-y-5">
          <h2
            id="recommended-heading"
            className="text-xl font-semibold tracking-tight"
          >
            Recommended for you
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {isRecommendationLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={`rec-skel-${i}`} className="h-52 rounded-xl" />
                ))
              : recommendedUniversities.map((university) =>
                  renderUniversityCard(university, "recommended"),
                )}
          </div>
        </section>
      ) : null}

      {/* ─── Largest catalogs, only before the visitor narrows the list ─── */}
      {!isLoading && !isFiltering && hotPicks.length > 0 ? (
        <section aria-labelledby="picks-heading" className="space-y-5">
          <h2
            id="picks-heading"
            className="text-xl font-semibold tracking-tight"
          >
            Most programs to choose from
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {hotPicks.map((university) => renderUniversityCard(university))}
          </div>
        </section>
      ) : null}

      {/* ─── All Universities ─── */}
      {!isLoading ? (
        <section
          id="all-universities"
          aria-labelledby="all-heading"
          className="scroll-mt-24 space-y-5"
        >
          <h2 id="all-heading" className="text-xl font-semibold tracking-tight">
            {isFiltering ? "Results" : "All universities"}
          </h2>

          {paginatedUniversities.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No universities match"
              description="Try a shorter search, or choose a different country."
            />
          ) : (
            <motion.div
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {paginatedUniversities.map((university) =>
                renderUniversityCard(university),
              )}
            </motion.div>
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-1 pt-2">
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
                aria-label="Previous page"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                <ChevronLeft className="size-4" />
              </Button>
              {pageNumbers.map((p, idx) =>
                p === "ellipsis" ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="px-1 text-sm text-muted-foreground"
                  >
                    …
                  </span>
                ) : (
                  <Button
                    key={p}
                    variant={p === page ? "default" : "ghost"}
                    aria-current={p === page ? "page" : undefined}
                    size="icon"
                    className="size-9 text-sm"
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </Button>
                ),
              )}
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
                aria-label="Next page"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* ─── Sticky Comparison Bar ─── */}
      <AnimatePresence>
        {selectedForCompare.length > 0 ? (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-x-0 bottom-0 z-50 border-t bg-card"
          >
            <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
              <span className="text-sm font-medium text-muted-foreground">
                Comparing
              </span>
              <div className="flex flex-1 flex-wrap gap-2">
                {selectedForCompare.map((id) => {
                  const uni = universityById[id];
                  return uni ? (
                    <Badge
                      key={id}
                      variant="secondary"
                      className="gap-1.5 pl-2.5 pr-1.5"
                    >
                      {uni.name}
                      <button
                        type="button"
                        onClick={() => handleToggleCompare(id)}
                        aria-label={`Remove ${uni.name} from comparison`}
                        className="ml-0.5 rounded-full p-0.5 hover:bg-muted-foreground/20"
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ) : null;
                })}
              </div>
              {selectedForCompare.length >= 2 ? (
                <Button asChild size="sm" className="shrink-0 gap-1.5">
                  <Link href={compareHref}>
                    Compare {selectedForCompare.length}
                  </Link>
                </Button>
              ) : (
                <Button disabled size="sm" className="shrink-0">
                  Select {2 - selectedForCompare.length} more
                </Button>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export default function UniversitiesBrowsePage() {
  return (
    <Suspense>
      <UniversitiesBrowse />
    </Suspense>
  );
}
