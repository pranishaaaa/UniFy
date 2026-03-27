"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, MapPin, Trophy } from "lucide-react";
import { motion } from "motion/react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cardHover } from "@/lib/motion";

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
    <motion.div
      variants={cardHover}
      initial="rest"
      whileHover="hover"
      whileTap={{ scale: 0.99 }}
    >
      <Card className="group overflow-hidden rounded-2xl border border-border/60 bg-card/90 shadow-sm backdrop-blur-sm transition-colors">
        {/* Hero image */}
        <div className="relative h-48 overflow-hidden bg-secondary-200">
          <Image
            src={image}
            alt={university.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
          {/* Gradient overlay */}
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
          {/* Decorative corner */}
          <div className="pointer-events-none absolute -right-4 -top-4 size-24 rounded-full bg-white/10 blur-xl" />

          {typeof university.qsRank === "number" ? (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/30 bg-black/40 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
              <Trophy className="size-3" />
              QS #{university.qsRank}
            </span>
          ) : null}

          <motion.button
            whileTap={{ scale: 0.85 }}
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-white/90 shadow-lg backdrop-blur-sm transition-colors hover:bg-white disabled:opacity-40"
            onClick={() => university.onToggleFavorite?.(university.id)}
            aria-label="Toggle favorite"
            disabled={!canToggleFavorite}
          >
            <Heart
              className={`size-4 transition-colors ${university.isFavorite ? "fill-rose-500 text-rose-500" : "text-foreground/70"}`}
            />
          </motion.button>

          {/* Bottom info overlay */}
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="line-clamp-1 text-lg font-bold text-white drop-shadow-md">
              {university.name}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-white/80">
              <MapPin className="size-3.5" />
              <span className="line-clamp-1">
                {university.location || "Location not available"}
              </span>
            </div>
          </div>
        </div>

        <CardContent className="space-y-3 p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Trophy className="size-4 text-primary/60" />
            <span>{university.coursesCount ?? 0} programs available</span>
          </div>

          {university.description ? (
            <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {university.description}
            </p>
          ) : null}

          {typeof university.recommendationScore === "number" ||
          university.recommendationReason ? (
            <div className="flex flex-wrap gap-2">
              {recommendationPercent !== null ? (
                <span className="rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent">
                  {recommendationPercent}% Match
                </span>
              ) : null}
              {university.recommendationReason ? (
                <span className="line-clamp-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  {university.recommendationReason}
                </span>
              ) : null}
            </div>
          ) : null}

          {canToggleCompare ? (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button asChild variant="outline" className="border-border/60">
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
    </motion.div>
  );
}
