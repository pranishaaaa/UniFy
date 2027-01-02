"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Building2,
  GraduationCap,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { UniversityCard } from "@/components/cards/university-card";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import {
  fetchRecommendations,
  toRecommendedUniversities,
} from "@/lib/recommendations";

const RECOMMENDATION_SIZE = 3;

export default function StudentDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const universitiesQuery = useQuery({
    queryKey: ["universities"],
    queryFn: () => apiFetch<ReadUniversityDto[]>("/api/universities"),
  });

  const recommendationQuery = useQuery({
    queryKey: ["recommendations", user?.id, { topN: RECOMMENDATION_SIZE }],
    enabled:
      user?.role === "Student" && (universitiesQuery.data?.length ?? 0) > 0,
    queryFn: () => fetchRecommendations(RECOMMENDATION_SIZE),
    retry: false,
  });

  const universities = useMemo(
    () => universitiesQuery.data ?? [],
    [universitiesQuery.data],
  );
  const isLoading = universitiesQuery.isLoading;
  const error = universitiesQuery.error as Error | null;

  const recommended = useMemo(
    () => toRecommendedUniversities(recommendationQuery.data, universities),
    [recommendationQuery.data, universities],
  );

  const hotPicks = useMemo(() => {
    return [...universities]
      .sort((a, b) => (b.coursesCount ?? 0) - (a.coursesCount ?? 0))
      .slice(0, 3);
  }, [universities]);

  const totalPrograms = useMemo(
    () =>
      universities.reduce(
        (sum, university) => sum + (university.coursesCount ?? 0),
        0,
      ),
    [universities],
  );

  if (!authLoading && !user) {
    router.replace("/login");
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader
        title={user ? `Hi, ${user.username}` : "Home"}
        subtitle="Your recommendations and the universities with the most programs."
        actions={
          <Button asChild>
            <Link href="/universities">Browse universities</Link>
          </Button>
        }
      />

      {error ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error.message}
        </p>
      ) : null}

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, i) => (
              <Skeleton key={`stat-skel-${i}`} className="h-28 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={`card-skel-${i}`} className="h-52 rounded-xl" />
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
          <div className="grid gap-4 sm:grid-cols-2">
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
          </div>

          <motion.div
            variants={fadeInUp}
            className="space-y-5"
          >
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold">
                {recommendationQuery.data?.personalized === false
                  ? "Popular starting points"
                  : "Recommended for you"}
              </h2>
            </div>

            {recommended.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {recommendationQuery.isError
                  ? "Recommendations are unavailable right now. You can still search and browse."
                  : recommendationQuery.isLoading
                    ? "Personalized recommendations are getting prepared."
                    : "No recommendations yet. Search for or save universities to get some."}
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
                    <UniversityCard university={university} />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            variants={fadeInUp}
            className="space-y-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-semibold">Most programs to choose from</h2>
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
                  <UniversityCard university={university} />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </motion.section>
      ) : null}
    </div>
  );
}
