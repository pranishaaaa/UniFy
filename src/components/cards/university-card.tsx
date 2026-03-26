"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Trophy } from "lucide-react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type University = ReadUniversityDto & {
  qsRank?: number | null;
  coursesCount?: number;
  recommendationScore?: number;
  recommendationReason?: string;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  isSelectedForCompare?: boolean;
  onToggleCompare?: (id: string) => void;
};

export function UniversityCard({ university }: { university: University }) {
  const image = university.photos?.[0] || "/image.png";
  const canToggleFavorite = typeof university.onToggleFavorite === "function";
  const canToggleCompare = typeof university.onToggleCompare === "function";
  const recommendationPercent =
    typeof university.recommendationScore === "number"
      ? Math.round(
          university.recommendationScore <= 1
            ? university.recommendationScore * 100
            : university.recommendationScore,
        )
      : null;

  return (
    <Card className="group overflow-hidden rounded-2xl border border-border/80 bg-card/95 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10 dark:hover:shadow-black/30">
      <div className="relative h-44 overflow-hidden bg-secondary-200">
        <Image
          src={image}
          alt={university.name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/65 to-transparent" />
        <div className="pointer-events-none absolute right-0 top-0 h-20 w-20 rounded-bl-3xl bg-white/10 backdrop-blur-sm" />
        {typeof university.qsRank === "number" ? (
          <span className="absolute left-3 top-3 rounded-full border border-white/50 bg-black/50 px-2 py-1 text-xs font-medium text-white backdrop-blur">
            QS #{university.qsRank}
          </span>
        ) : null}
        <Button
          size="icon-sm"
          variant="secondary"
          className="absolute right-3 top-3 bg-white/90 text-foreground hover:bg-white"
          onClick={() => university.onToggleFavorite?.(university.id)}
          aria-label="Toggle favorite"
          disabled={!canToggleFavorite}
        >
          <Heart
            className={
              university.isFavorite ? "fill-current text-rose-600" : ""
            }
          />
        </Button>
      </div>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-lg font-semibold text-foreground">
            {university.name}
          </h3>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4" />
          <span className="line-clamp-1">
            {university.location || "Location not available"}
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Trophy className="size-4" />
          <span>{university.coursesCount ?? 0} programs available</span>
        </div>

        {university.description ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">
            {university.description}
          </p>
        ) : null}

        {typeof university.recommendationScore === "number" ||
        university.recommendationReason ? (
          <div className="flex flex-wrap gap-2">
            {recommendationPercent !== null ? (
              <span className="rounded-full bg-accent/15 px-2 py-1 text-xs font-medium text-accent">
                Match {recommendationPercent}%
              </span>
            ) : null}
            {university.recommendationReason ? (
              <span className="line-clamp-1 rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                {university.recommendationReason}
              </span>
            ) : null}
          </div>
        ) : null}

        {canToggleCompare ? (
          <div className="grid grid-cols-2 gap-2">
            <Button asChild variant="outline">
              <Link href={`/universities/${university.id}`}>Details</Link>
            </Button>
            <Button
              variant={
                university.isSelectedForCompare ? "default" : "secondary"
              }
              onClick={() => university.onToggleCompare?.(university.id)}
            >
              {university.isSelectedForCompare ? "Selected" : "Compare"}
            </Button>
          </div>
        ) : (
          <Button asChild className="w-full">
            <Link href={`/universities/${university.id}`}>View Details</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
