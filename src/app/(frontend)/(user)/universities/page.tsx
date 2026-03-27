"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Filter,
  Flame,
  Globe,
  GraduationCap,
  Search,
  Sparkles,
  TrendingUp,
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

export default function UniversitiesBrowsePage() {
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [country, setCountry] = useState("all");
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
    index: number = 0,
  ) => (
    <motion.div key={university.id} variants={fadeInUp} tabIndex={index}>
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
      {/* ─── Hero / Stats ─── */}
      <motion.section
        className="relative overflow-hidden rounded-3xl border border-border/50 bg-linear-to-br from-primary/10 via-background to-accent/10 p-6 md:p-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/4 h-60 w-60 rounded-full bg-accent/15 blur-3xl" />
        <div className="pointer-events-none absolute right-1/3 top-1/2 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />

        <div className="relative space-y-6">
          <PageHeader
            title="Discover Universities"
            subtitle="Recommendations, hot picks, and a full searchable directory in one place."
            badge={
              <Badge
                variant="secondary"
                className="gap-1.5 border-primary/20 bg-primary/10 text-primary"
              >
                <Globe className="size-3" />
                {filtered.length} matches
              </Badge>
            }
            actions={
              selectedForCompare.length >= 2 ? (
                <Button asChild size="lg" className="gap-2">
                  <Link href={compareHref}>
                    Compare ({selectedForCompare.length})
                  </Link>
                </Button>
              ) : null
            }
          />

          <motion.div
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <motion.div
              variants={fadeInUp}
              className="group rounded-2xl border border-border/50 bg-card/70 p-4 backdrop-blur-sm transition-colors hover:bg-card/90"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-primary/10 p-2.5 text-primary">
                  <GraduationCap className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Universities
                  </p>
                  <p className="text-2xl font-bold tracking-tight">
                    {universities.length}
                  </p>
                </div>
              </div>
            </motion.div>
            <motion.div
              variants={fadeInUp}
              className="group rounded-2xl border border-border/50 bg-card/70 p-4 backdrop-blur-sm transition-colors hover:bg-card/90"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-accent/10 p-2.5 text-accent">
                  <Sparkles className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Recommended
                  </p>
                  <p className="text-2xl font-bold tracking-tight">
                    {recommendedUniversities.length}
                  </p>
                </div>
              </div>
            </motion.div>
            <motion.div
              variants={fadeInUp}
              className="group rounded-2xl border border-border/50 bg-card/70 p-4 backdrop-blur-sm transition-colors hover:bg-card/90"
            >
              <div className="flex items-center gap-3">
                <span className="rounded-xl bg-warning/10 p-2.5 text-warning">
                  <TrendingUp className="size-4" />
                </span>
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    Compare Queue
                  </p>
                  <p className="text-2xl font-bold tracking-tight">
                    {selectedForCompare.length}
                    <span className="text-base font-normal text-muted-foreground">
                      /3
                    </span>
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.section>

      {/* ─── Search & Filters ─── */}
      <motion.section
        className="space-y-4 rounded-2xl border border-border/60 bg-card/80 p-4 shadow-sm backdrop-blur-sm sm:p-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <div className="flex items-center gap-2">
          <div className="rounded-lg bg-primary/10 p-1.5">
            <Filter className="size-4 text-primary" />
          </div>
          <h2 className="text-base font-semibold tracking-tight">
            Search & Filters
          </h2>
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_180px_auto_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => {
                setPage(1);
                setSearchInput(e.target.value);
              }}
              placeholder={
                searchMode === "semantic"
                  ? "Describe your ideal university..."
                  : "University, city, keyword..."
              }
              className="h-10 pl-9"
            />
          </div>

          <Select
            value={country}
            onValueChange={(val) => {
              setPage(1);
              setCountry(val);
            }}
          >
            <SelectTrigger className="h-10">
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

          <div className="flex rounded-lg border border-border/60 bg-muted/50 p-1">
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setSearchMode("normal");
              }}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all",
                searchMode === "normal"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Search className="size-3.5" />
              Normal
            </button>
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setSearchMode("semantic");
              }}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all",
                searchMode === "semantic"
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Zap className="size-3.5" />
              Semantic
            </button>
          </div>

          {canManagePreferences ? (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLoadPreferences}
                className="h-10 text-xs"
              >
                Load Saved
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSavePreferences}
                className="h-10 text-xs"
              >
                Save Filters
              </Button>
            </div>
          ) : (
            <p className="self-center text-xs text-muted-foreground">
              Login as a student to save preferences.
            </p>
          )}
        </div>
      </motion.section>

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
            <div
              key={`skel-${i}`}
              className="space-y-3 rounded-2xl border border-border/50 bg-card/60 p-4"
            >
              <Skeleton className="h-40 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <div className="flex gap-2 pt-1">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            </div>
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
              Running semantic search with intent matching…
            </span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* ─── Recommended For You ─── */}
      {!isLoading ? (
        <motion.section
          className="space-y-4 rounded-2xl border border-border/60 bg-linear-to-br from-primary/3 to-transparent p-4 shadow-sm sm:p-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-primary/10 p-1.5">
                <Sparkles className="size-4 text-primary" />
              </div>
              <h2 className="text-lg font-semibold tracking-tight">
                Recommended For You
              </h2>
            </div>
            {!canManagePreferences ? (
              <Badge
                variant="outline"
                className="text-xs font-normal text-muted-foreground"
              >
                Student login required
              </Badge>
            ) : null}
          </div>

          {isRecommendationLoading ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={`rec-skel-${i}`}
                  className="space-y-3 rounded-2xl border border-border/50 bg-card/40 p-4"
                >
                  <Skeleton className="h-36 w-full rounded-xl" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : !canManagePreferences || recommendedUniversities.length === 0 ? (
            <EmptyState
              icon={Sparkles}
              title={
                !canManagePreferences
                  ? "Personalized Recommendations"
                  : "No Recommendations Yet"
              }
              description={
                !canManagePreferences
                  ? "Sign in as a student to get AI-powered university recommendations tailored to your profile."
                  : "No recommendations match your current filters. Try adjusting your search."
              }
            />
          ) : (
            <motion.div
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {recommendedUniversities.map((university, idx) =>
                renderUniversityCard(university, "recommended", idx),
              )}
            </motion.div>
          )}
        </motion.section>
      ) : null}

      {/* ─── Hot Picks ─── */}
      {!isLoading ? (
        <motion.section
          className="space-y-4 rounded-2xl border border-border/60 bg-linear-to-br from-warning/3 to-transparent p-4 shadow-sm sm:p-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-warning/10 p-1.5">
              <Flame className="size-4 text-warning" />
            </div>
            <h2 className="text-lg font-semibold tracking-tight">Hot Picks</h2>
            <Badge variant="secondary" className="text-xs">
              Top by courses
            </Badge>
          </div>

          {hotPicks.length === 0 ? (
            <EmptyState
              icon={Flame}
              title="No Hot Picks"
              description="No trending universities match your current filters."
            />
          ) : (
            <motion.div
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {hotPicks.map((university, idx) =>
                renderUniversityCard(university, "default", idx),
              )}
            </motion.div>
          )}
        </motion.section>
      ) : null}

      {/* ─── All Universities ─── */}
      {!isLoading ? (
        <motion.section
          id="all-universities"
          className="space-y-4 rounded-2xl border border-border/60 bg-card/80 p-4 shadow-sm backdrop-blur-sm sm:p-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="rounded-lg bg-secondary/80 p-1.5">
                <BookOpen className="size-4 text-foreground" />
              </div>
              <h2 className="text-lg font-semibold tracking-tight">
                All Universities
              </h2>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              {filtered.length} total &middot; Page {page}/{totalPages}
            </span>
          </div>

          {paginatedUniversities.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No Results"
              description="No universities match your current search and filter criteria. Try adjusting your query."
            />
          ) : (
            <motion.div
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {paginatedUniversities.map((university, idx) =>
                renderUniversityCard(university, "default", idx),
              )}
            </motion.div>
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-1 pt-2">
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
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
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
              >
                <ChevronRight className="size-4" />
              </Button>
            </div>
          ) : null}
        </motion.section>
      ) : null}

      {/* ─── Sticky Comparison Bar ─── */}
      <AnimatePresence>
        {selectedForCompare.length > 0 ? (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-x-0 bottom-0 z-50 border-t border-border/60 bg-card/95 shadow-lg backdrop-blur-xl"
          >
            <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
              <span className="text-sm font-medium text-muted-foreground">
                Comparing:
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
