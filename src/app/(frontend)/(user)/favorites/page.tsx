"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkPlus } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { UniversityCard } from "@/components/cards/university-card";
import { apiFetch } from "@/lib/api";

type University = {
  id: string;
  name: string;
  description: string | null;
  location: string;
  photos: string[];
};

type Favorite = {
  id: string;
  universityId: string;
};

type Course = {
  universityId: string;
};

export default function FavoritesPage() {
  const queryClient = useQueryClient();
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);

  const universitiesQuery = useQuery({
    queryKey: ["universities"],
    queryFn: () => apiFetch<University[]>("/api/universities"),
  });

  const favoritesQuery = useQuery({
    queryKey: ["favorites"],
    queryFn: () => apiFetch<Favorite[]>("/api/favorites"),
  });

  const coursesQuery = useQuery({
    queryKey: ["courses"],
    queryFn: () => apiFetch<Course[]>("/api/courses"),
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

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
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
      {error ? <p className="mb-4 text-sm text-destructive">{error}</p> : null}
      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading favorites...</p>
      ) : null}
      {!isLoading && favoriteUniversities.length === 0 ? (
        <EmptyState
          icon={BookmarkPlus}
          title="You haven't saved any universities yet"
          description="Start exploring and save institutions to compare later."
          action={
            <Button asChild>
              <Link href="/universities">Explore Universities</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {favoriteUniversities.map((university) => (
            <UniversityCard
              key={university.id}
              university={{
                id: university.id,
                name: university.name,
                location: university.location,
                description: university.description,
                photos: university.photos,
                coursesCount: coursesCountByUniversity[university.id] ?? 0,
                isFavorite: true,
                onToggleFavorite: handleToggleFavorite,
                isSelectedForCompare: selectedForCompare.includes(
                  university.id,
                ),
                onToggleCompare: handleToggleCompare,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
