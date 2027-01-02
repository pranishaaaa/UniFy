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
import type { ReadFavoriteDto } from "@/lib/validators/favorite.validator";
import type { UpsertStudentPreferenceDto } from "@/lib/validators/student-preference.validator";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import type { MatchedCourseDto } from "@/lib/validators/recommendation.validator";
import {
  MAX_QUERY_LENGTH,
  MIN_QUERY_LENGTH,
} from "@/lib/validators/search.validator";
import { UniversityCard } from "@/components/cards/university-card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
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
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import {
  fetchRecommendations,
  toRecommendedUniversities,
  type RecommendedUniversity,
} from "@/lib/recommendations";
import { useRecordSearch } from "@/lib/use-record-search";
import { useAuth } from "@/providers/auth-provider";

type SearchMode = "normal" | "semantic";

type ListedUniversity = ReadUniversityDto & {
  matchedCourses?: MatchedCourseDto[];
};

const PAGE_SIZE = 9;
const TOP_SECTION_SIZE = 6;
const SEMANTIC_LIMIT = 27;

function describeMatches(courses: MatchedCourseDto[] = []): string | undefined {
  if (courses.length === 0) return undefined;
  return `Teaches ${courses
    .slice(0, 2)
    .map((course) => course.title)
    .join(" and ")}`;
}

function getCountry(university: ReadUniversityDto): string | undefined {
  return university.location.split(",").at(-1)?.trim();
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

  const matchesCountry =
    country === "all" || getCountry(university) === country;

  return matchesQuery && matchesCountry;
}

function UniversitiesBrowse() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedQuery, setDebouncedQuery] = useState(initialSearch);
  const [countryInput, setCountryInput] = useState(
    searchParams.get("country") ?? "all",
  );
  const [searchMode, setSearchMode] = useState<SearchMode>("normal");
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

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

  const universities = useMemo(
    () => universitiesQuery.data ?? [],
    [universitiesQuery.data],
  );
  const countries = useMemo(() => {
    return Array.from(
      new Set(
        universities
          .map(getCountry)
          .filter((value): value is string => Boolean(value)),
      ),
    ).sort();
  }, [universities]);

  // Links and older saved preferences spell the country in lower case.
  const country =
    countries.find(
      (item) => item.toLowerCase() === countryInput.toLowerCase(),
    ) ?? "all";

  const { user } = useAuth();
  const canManagePreferences = user?.role === "Student";

  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    enabled: canManagePreferences,
    queryFn: () => apiFetch<ReadFavoriteDto[]>("/api/favorites"),
  });

  const query = debouncedQuery.trim();
  const isSemantic =
    searchMode === "semantic" && query.length >= MIN_QUERY_LENGTH;

  const semanticQuery = useQuery({
    queryKey: ["universities", "semantic", query, country],
    // Until the countries are known, the country filter would be left out.
    enabled: isSemantic && universities.length > 0,
    queryFn: () => {
      const params = new URLSearchParams({
        q: query,
        limit: String(SEMANTIC_LIMIT),
      });
      if (country !== "all") {
        params.set("country", country);
      }

      return apiFetch<{ results: ListedUniversity[] }>(
        `/api/universities/semantic-search?${params.toString()}`,
      );
    },
    retry: false,
  });

  const recommendationsQuery = useQuery({
    queryKey: [
      "recommendations",
      user?.id,
      { topN: TOP_SECTION_SIZE, country },
    ],
    enabled: canManagePreferences && universities.length > 0,
    queryFn: () =>
      fetchRecommendations(
        TOP_SECTION_SIZE,
        country === "all" ? undefined : { country },
      ),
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
      void queryClient.invalidateQueries({ queryKey: ["recommendations"] });
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const savePreferencesMutation = useMutation({
    mutationFn: () =>
      apiFetch("/api/student-preferences", {
        method: "PUT",
        body: JSON.stringify({
          preferredCountry: country === "all" ? null : country,
          preferredField: searchInput.trim().slice(0, 120) || null,
        }),
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    },
  });

  const loadPreferencesMutation = useMutation({
    mutationFn: () =>
      apiFetch<UpsertStudentPreferenceDto | null>("/api/student-preferences"),
  });

  const clearHistoryMutation = useMutation({
    mutationFn: () => apiFetch("/api/search-history", { method: "DELETE" }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["recommendations"] });
    },
  });

  const isLoading = universitiesQuery.isLoading;
  const isSemanticLoading = semanticQuery.isLoading;
  const isRecommendationLoading = recommendationsQuery.isLoading;

  const favorites = useMemo(
    () => favoritesQuery.data ?? [],
    [favoritesQuery.data],
  );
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

  const filteredNormal = useMemo(
    () =>
      universities.filter((uni) =>
        matchesUniversityFilters(uni, debouncedQuery, country),
      ),
    [country, debouncedQuery, universities],
  );

  // Keyword matches stand in when the description can't be searched.
  const showSemantic = isSemantic && !semanticQuery.isError;
  const filtered: ListedUniversity[] = useMemo(
    () =>
      showSemantic ? (semanticQuery.data?.results ?? []) : filteredNormal,
    [showSemantic, semanticQuery.data, filteredNormal],
  );

  useRecordSearch(
    searchMode === "normal" && !isLoading
      ? {
          query,
          country: country === "all" ? null : country,
          resultCount: filteredNormal.length,
        }
      : null,
  );

  // The AI service already applied the country.
  const recommendedUniversities = useMemo(
    () =>
      toRecommendedUniversities(recommendationsQuery.data, universities).filter(
        (uni) => matchesUniversityFilters(uni, debouncedQuery, "all"),
      ),
    [recommendationsQuery.data, universities, debouncedQuery],
  );

  const recommendedIdSet = useMemo(
    () => new Set(recommendedUniversities.map((uni) => uni.id)),
    [recommendedUniversities],
  );

  const hotPicks = useMemo(() => {
    const pool = [...filtered]
      .filter((uni) => !recommendedIdSet.has(uni.id))
      .sort(
        (a, b) => (b.coursesCount ?? 0) - (a.coursesCount ?? 0),
      );

    return pool.slice(0, TOP_SECTION_SIZE);
  }, [filtered, recommendedIdSet]);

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
    if (!canManagePreferences) {
      setActionError("Login as a student to save favorites.");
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
      setNotice(null);
      await savePreferencesMutation.mutateAsync();
      setNotice("Filters saved.");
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
      setNotice(null);
      const preference = await loadPreferencesMutation.mutateAsync();

      if (!preference) {
        setActionError("No saved preferences found.");
        return;
      }

      const savedCountry = preference.preferredCountry;
      if (
        savedCountry &&
        !countries.some(
          (item) => item.toLowerCase() === savedCountry.toLowerCase(),
        )
      ) {
        setNotice("The country you saved has no universities on UniFy now.");
      }

      setPage(1);
      setCountryInput(savedCountry ?? "all");
      setSearchInput(preference.preferredField ?? "");
      setDebouncedQuery(preference.preferredField ?? "");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to load preferences",
      );
    }
  };

  const handleClearHistory = async () => {
    try {
      setActionError(null);
      setNotice(null);
      await clearHistoryMutation.mutateAsync();
      setNotice("Search history cleared.");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to clear search history",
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
    (favoritesQuery.error as Error | null);

  const error = actionError ?? queryError?.message ?? null;

  const renderUniversityCard = (
    university: ReadUniversityDto & Partial<RecommendedUniversity>,
  ) => (
    <motion.div key={university.id} variants={fadeInUp}>
      <UniversityCard
        university={{
          ...university,
          isFavorite: Boolean(favoriteIdByUniversity[university.id]),
          onToggleFavorite: canManagePreferences
            ? handleToggleFavorite
            : undefined,
          isSelectedForCompare: selectedForCompare.includes(university.id),
          onToggleCompare: handleToggleCompare,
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
              maxLength={MAX_QUERY_LENGTH}
              className="pl-10"
            />
          </div>

          <Select
            value={country}
            onValueChange={(val) => {
              setPage(1);
              setCountryInput(val);
            }}
          >
            <SelectTrigger className="w-full lg:w-52" aria-label="Country">
              <Globe className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
              <SelectValue placeholder="All countries" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All countries</SelectItem>
              {countries.map((item) => (
                <SelectItem key={item} value={item}>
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

        {canManagePreferences ? (
          <p className="mt-3 text-sm text-muted-foreground">
            Your searches shape your recommendations.{" "}
            <ConfirmDialog
              title="Clear search history?"
              description="Your recommendations will no longer take your past searches into account."
              confirmText="Clear history"
              onConfirm={handleClearHistory}
              trigger={
                <button
                  type="button"
                  className="underline underline-offset-4 hover:text-foreground"
                >
                  Clear search history
                </button>
              }
            />
          </p>
        ) : null}
        <p role="status" className="text-sm text-muted-foreground">
          {notice ? <span className="mt-2 block">{notice}</span> : null}
          {isSemantic && semanticQuery.isError ? (
            <span className="mt-2 block">
              Describe search is unavailable right now, so these are keyword
              matches.
            </span>
          ) : null}
          {recommendationsQuery.isError ? (
            <span className="mt-2 block">
              Recommendations are unavailable right now. You can still search
              and browse.
            </span>
          ) : null}
        </p>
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
            {recommendationsQuery.data?.personalized === false
              ? "Popular starting points"
              : "Recommended for you"}
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {isRecommendationLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={`rec-skel-${i}`} className="h-52 rounded-xl" />
                ))
              : recommendedUniversities.map((university) =>
                  renderUniversityCard(university),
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
      {!isLoading && !isSemanticLoading ? (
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
                renderUniversityCard({
                  ...university,
                  recommendationReason: describeMatches(
                    university.matchedCourses,
                  ),
                }),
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
