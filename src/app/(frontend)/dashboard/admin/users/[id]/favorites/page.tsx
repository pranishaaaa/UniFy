"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, Heart } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { UniversityCard } from "@/components/cards/university-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { staggerContainer, fadeInUp } from "@/lib/motion";

interface FavoriteRow {
  id: string;
  studentId: string;
  universityId: string;
}

export default function AdminUserFavoritesPage() {
  const { id: userId } = useParams<{ id: string }>();
  const [universities, setUniversities] = useState<ReadUniversityDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [allFavorites, allUniversities] = await Promise.all([
          apiFetch<FavoriteRow[]>("/api/favorites"),
          apiFetch<ReadUniversityDto[]>("/api/universities"),
        ]);
        const userFavIds = new Set(
          allFavorites
            .filter((f) => f.studentId === userId)
            .map((f) => f.universityId),
        );
        setUniversities(allUniversities.filter((u) => userFavIds.has(u.id)));
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    }
    if (userId) load();
  }, [userId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-5 w-72" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href={`/dashboard/admin/users/${userId}`}>
          <ArrowLeft className="mr-1 size-4" />
          Back to User
        </Link>
      </Button>

      <PageHeader
        title="User Favorites"
        subtitle="Universities this user has saved."
        badge={<Badge variant="secondary">{universities.length} saved</Badge>}
      />

      {universities.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorites"
          description="This user hasn't saved any universities yet."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
        >
          {universities.map((u) => (
            <motion.div key={u.id} variants={fadeInUp}>
              <UniversityCard university={u} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
