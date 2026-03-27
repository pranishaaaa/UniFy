"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BookmarkPlus,
  Compass,
  GraduationCap,
  Scale,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import type { ReadFavoriteDto } from "@/lib/validators/favorite.validator";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UniversityCard } from "@/components/cards/university-card";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

export default function FavoritesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);

  const universitiesQuery = useQuery({
    queryKey: ["universities"],
    queryFn: () => apiFetch<ReadUniversityDto[]>("/api/universities"),
  });

  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    queryFn: () => apiFetch<ReadFavoriteDto[]>("/api/favorites"),
  });

  const coursesQuery = useQuery({
    queryKey: ["courses"],
    queryFn: () => apiFetch<ReadCourseDto[]>("/api/courses"),
  });

  const universities = useMemo(
    () => universitiesQuery.data ?? [],
    [universitiesQuery.data],
  );
  const favorites = useMemo(
    () => favoritesQuery.data ?? [],
    [favoritesQuery.data],
  );
  const courses = useMemo(() => coursesQuery.data ?? [], [coursesQuery.data]);
  const isLoading =
    universitiesQuery.isLoading ||
    favoritesQuery.isLoading ||
    coursesQuery.isLoading;

  const removeFavoriteMutation = useMutation({
    mutationFn: (favoriteId: string) =>
      apiFetch(`/api/favorites/${favoriteId}`, { method: "DELETE" }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["favorites"] });
    },
  });

  const favoriteIdByUniversity = useMemo(() => {
    return favorites.reduce<Record<string, string>>((acc, favorite) => {
      acc[favorite.universityId] = favorite.id;
      return acc;
    }, {});
  }, [favorites]);

  const favoriteUniversities = useMemo(() => {
    const favoriteIds = new Set(
      favorites.map((favorite) => favorite.universityId),
    );
    return universities.filter((university) => favoriteIds.has(university.id));
  }, [favorites, universities]);

  const coursesCountByUniversity = useMemo(() => {
    return courses.reduce<Record<string, number>>((acc, course) => {
      acc[course.universityId] = (acc[course.universityId] ?? 0) + 1;
      return acc;
    }, {});
  }, [courses]);

  const handleToggleFavorite = async (universityId: string) => {
    const favoriteId = favoriteIdByUniversity[universityId];
    if (!favoriteId) return;

    try {
      setActionError(null);
      await removeFavoriteMutation.mutateAsync(favoriteId);
      setSelectedForCompare((prev) => prev.filter((id) => id !== universityId));
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to remove favorite",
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
    (favoritesQuery.error as Error | null) ??
    (coursesQuery.error as Error | null);
  const error = actionError ?? queryError?.message ?? null;

  if (!authLoading && !user) {
    router.replace("/login");
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <motion.section
        className="relative overflow-hidden rounded-3xl border border-border/70 bg-linear-to-br from-primary/10 via-background to-accent/10 p-6 sm:p-8"
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="pointer-events-none absolute -right-16 -top-14 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/4 h-52 w-52 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative space-y-4">
          <PageHeader
            title="Saved Universities"
            subtitle="Manage your shortlist and compare your top picks."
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

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">Saved</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {favoriteUniversities.length}
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">Compare Queue</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {selectedForCompare.length}/3
              </p>
            </div>
            <div className="rounded-2xl border border-border/70 bg-card/80 p-4 backdrop-blur">
              <p className="text-xs text-muted-foreground">
                Programs in Shortlist
              </p>
              <p className="mt-1 text-2xl font-semibold tracking-tight">
                {favoriteUniversities.reduce(
                  (sum, uni) => sum + (coursesCountByUniversity[uni.id] ?? 0),
                  0,
                )}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.div
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <StatCard
          label="Universities Saved"
          value={favoriteUniversities.length}
          icon={BookmarkPlus}
        />
        <StatCard
          label="Ready to Compare"
          value={selectedForCompare.length}
          icon={Scale}
        />
        <StatCard
          label="Programs in Shortlist"
          value={favoriteUniversities.reduce(
            (sum, uni) => sum + (coursesCountByUniversity[uni.id] ?? 0),
            0,
          )}
          icon={GraduationCap}
        />
      </motion.div>

      {error ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={`fav-skel-${i}`}
              className="overflow-hidden rounded-2xl border border-border/60 bg-card/80"
            >
              <Skeleton className="h-48 w-full rounded-none" />
              <div className="space-y-2 p-5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-2/3" />
                <Skeleton className="mt-3 h-9 w-full rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      ) : null}
      {!isLoading && favoriteUniversities.length === 0 ? (
        <EmptyState
          icon={BookmarkPlus}
          title="You haven't saved any universities yet"
          description="Start exploring and save institutions to compare later."
          action={
            <div className="flex items-center gap-2">
              <Button asChild>
                <Link href="/universities">Explore Universities</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/dashboard">
                  Back to Dashboard
                  <Sparkles className="size-4" />
                </Link>
              </Button>
            </div>
          }
        />
      ) : (
        <motion.div
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {favoriteUniversities.map((university, idx) => (
            <motion.div key={university.id} variants={fadeInUp}>
              <UniversityCard
                university={{
                  ...university,
                  coursesCount: coursesCountByUniversity[university.id] ?? 0,
                  isFavorite: true,
                  onToggleFavorite: handleToggleFavorite,
                  isSelectedForCompare: selectedForCompare.includes(
                    university.id,
                  ),
                  onToggleCompare: handleToggleCompare,
                }}
              />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
