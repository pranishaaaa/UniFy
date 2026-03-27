"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Building2,
  Flame,
  GraduationCap,
  Sparkles,
  Target,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { UniversityCard } from "@/components/cards/university-card";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

type RecommendationMeta = {
  score?: number;
  reason?: string;
};

const RECOMMENDATION_SIZE = 3;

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

export default function StudentDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const universitiesQuery = useQuery({
    queryKey: ["universities"],
    queryFn: () => apiFetch<ReadUniversityDto[]>("/api/universities"),
  });

  const coursesQuery = useQuery({
    queryKey: ["courses"],
    queryFn: () => apiFetch<ReadCourseDto[]>("/api/courses"),
  });

  const recommendationQuery = useQuery({
    queryKey: ["recommendations", "dashboard", RECOMMENDATION_SIZE],
    enabled:
      (universitiesQuery.data?.length ?? 0) > 0 &&
      (coursesQuery.data?.length ?? 0) > 0,
    queryFn: () =>
      apiFetch<unknown>("/api/recommendations", {
        method: "POST",
        body: JSON.stringify({ topN: RECOMMENDATION_SIZE }),
      }),
    retry: false,
  });

  const universities = useMemo(
    () => universitiesQuery.data ?? [],
    [universitiesQuery.data],
  );
  const courses = useMemo(() => coursesQuery.data ?? [], [coursesQuery.data]);
  const isLoading = universitiesQuery.isLoading || coursesQuery.isLoading;
  const error = (universitiesQuery.error ?? coursesQuery.error) as Error | null;

  const { recommendedUniversityIds, recommendationMetaByUniversityId } =
    useMemo(() => {
      if (
        !recommendationQuery.data ||
        universities.length === 0 ||
        courses.length === 0
      ) {
        return {
          recommendedUniversityIds: [] as string[],
          recommendationMetaByUniversityId: {} as Record<
            string,
            RecommendationMeta
          >,
        };
      }

      const recommendationData = extractRecommendationData(
        recommendationQuery.data,
        new Set(universities.map((university) => university.id)),
        courses.reduce<Record<string, string>>((acc, course) => {
          acc[course.id] = course.universityId;
          return acc;
        }, {}),
      );

      return {
        recommendedUniversityIds: recommendationData.ids,
        recommendationMetaByUniversityId: recommendationData.metaByUniversityId,
      };
    }, [courses, recommendationQuery.data, universities]);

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

  const recommended = useMemo(() => {
    return recommendedUniversityIds
      .map((id) => universityById[id])
      .filter((value): value is ReadUniversityDto => Boolean(value))
      .slice(0, RECOMMENDATION_SIZE);
  }, [recommendedUniversityIds, universityById]);

  const hotPicks = useMemo(() => {
    return [...universities]
      .sort(
        (a, b) =>
          (coursesCountByUniversity[b.id] ?? 0) -
          (coursesCountByUniversity[a.id] ?? 0),
      )
      .slice(0, 3);
  }, [universities, coursesCountByUniversity]);

  const totalPrograms = useMemo(
    () =>
      Object.values(coursesCountByUniversity).reduce(
        (sum, count) => sum + count,
        0,
      ),
    [coursesCountByUniversity],
  );

  const averageProgramsPerUniversity = useMemo(() => {
    if (universities.length === 0) return 0;
    return Math.round(totalPrograms / universities.length);
  }, [totalPrograms, universities.length]);

  if (!authLoading && !user) {
    router.replace("/login");
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <motion.section
        className="relative overflow-hidden rounded-3xl border border-border/70 bg-linear-to-br from-primary/10 via-background to-accent/15 p-6 md:p-9"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-primary/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-accent/25 blur-3xl" />
        <div className="relative space-y-4">
          <p className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            Student Home
          </p>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight md:text-4xl">
            Discover your next university move with tailored recommendations.
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Your recommendations, trending universities, and quick actions are
            all in one place.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/universities">
                Explore all universities
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/universities#all-universities">
                Jump to all results
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">
                Recommendation Pool
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {recommendedUniversityIds.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">Tracked Programs</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {totalPrograms}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">
                Avg Programs / Uni
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {averageProgramsPerUniversity}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {error ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error.message}
        </p>
      ) : null}

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={`stat-skel-${i}`}
                className="rounded-2xl border border-border/60 bg-card/80 p-5"
              >
                <div className="mb-3 flex items-start justify-between">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="size-9 rounded-xl" />
                </div>
                <Skeleton className="h-8 w-16" />
              </div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={`card-skel-${i}`}
                className="space-y-3 rounded-2xl border border-border/60 bg-card/80 p-0 overflow-hidden"
              >
                <Skeleton className="h-48 w-full rounded-none" />
                <div className="space-y-2 px-5 pb-5">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="mt-3 h-9 w-full rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {!isLoading ? (
        <motion.section
          className="space-y-6"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Universities"
              value={universities.length}
              icon={Building2}
            />
            <StatCard
              label="Programs"
              value={totalPrograms}
              icon={GraduationCap}
            />
            <StatCard
              label="Recommended"
              value={recommended.length}
              icon={Target}
            />
            <StatCard label="Hot Picks" value={hotPicks.length} icon={Flame} />
          </div>

          <motion.div
            variants={fadeInUp}
            className="space-y-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h2 className="text-xl font-semibold">Recommended for you</h2>
            </div>

            {recommended.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Personalized recommendations are getting prepared. Explore
                universities to improve your profile match.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {recommended.map((university, idx) => (
                  <motion.div
                    key={university.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                  >
                    <UniversityCard
                      university={{
                        ...university,
                        coursesCount:
                          coursesCountByUniversity[university.id] ?? 0,
                        recommendationScore:
                          recommendationMetaByUniversityId[university.id]
                            ?.score,
                        recommendationReason:
                          recommendationMetaByUniversityId[university.id]
                            ?.reason,
                      }}
                    />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="space-y-4 rounded-2xl border border-border/80 bg-card p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="size-4 text-accent" />
                <h2 className="text-xl font-semibold">Hot picks</h2>
              </div>
              <Button asChild variant="ghost" className="text-sm">
                <Link href="/universities">See all</Link>
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {hotPicks.map((university, idx) => (
                <motion.div
                  key={university.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
                  <UniversityCard
                    university={{
                      ...university,
                      coursesCount:
                        coursesCountByUniversity[university.id] ?? 0,
                    }}
                  />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.section>
      ) : null}
    </div>
  );
}
