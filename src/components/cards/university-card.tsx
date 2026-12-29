"use client";

import Link from "next/link";
import { Check, Heart, MapPin, Plus } from "lucide-react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import { Monogram } from "@/components/shared/monogram";
import { Button } from "@/components/ui/button";
import { cn, formatLocation } from "@/lib/utils";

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
  const { onToggleFavorite, onToggleCompare } = university;
  const recommendationPercent =
    typeof university.recommendationScore === "number"
      ? Math.round(
          university.recommendationScore <= 1
            ? university.recommendationScore * 100
            : university.recommendationScore,
        )
      : null;
  const programs = university.coursesCount;
  const hasFooter = programs !== undefined || Boolean(onToggleCompare);

  return (
    <article className="group relative flex h-full flex-col rounded-xl border bg-card p-5 transition-colors hover:border-primary/40 focus-within:border-primary/40">
      <div className="flex items-start gap-3.5">
        <Monogram name={university.name} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-semibold leading-snug tracking-tight">
            {/* The stretched link makes the whole card clickable. */}
            <Link
              href={`/universities/${university.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/40"
            >
              {university.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">
              {formatLocation(university.location)}
            </span>
          </p>
        </div>

        {onToggleFavorite ? (
          <button
            type="button"
            className="relative z-10 -mr-1.5 -mt-1.5 grid size-10 shrink-0 place-items-center rounded-lg outline-none transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/40"
            onClick={() => onToggleFavorite(university.id)}
            aria-label={
              university.isFavorite
                ? `Remove ${university.name} from saved`
                : `Save ${university.name}`
            }
            aria-pressed={Boolean(university.isFavorite)}
          >
            <Heart
              className={cn(
                "size-[1.125rem] transition-colors",
                university.isFavorite
                  ? "fill-accent text-accent"
                  : "text-muted-foreground",
              )}
            />
          </button>
        ) : null}
      </div>

      {university.description ? (
        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {university.description}
        </p>
      ) : null}

      {recommendationPercent !== null || university.recommendationReason ? (
        <p className="mt-3 line-clamp-2 text-sm text-primary">
          {recommendationPercent !== null ? (
            <span className="font-semibold">
              {recommendationPercent}% match
            </span>
          ) : null}
          {recommendationPercent !== null && university.recommendationReason
            ? ": "
            : null}
          {university.recommendationReason}
        </p>
      ) : null}

      {hasFooter ? (
        <div className="mt-auto flex min-h-9 items-end justify-between gap-3 pt-5">
          <p className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">
              {programs ?? 0}
            </span>{" "}
            {programs === 1 ? "program" : "programs"}
            {typeof university.qsRank === "number"
              ? `, QS rank ${university.qsRank}`
              : null}
          </p>
          {onToggleCompare ? (
            <Button
              type="button"
              size="sm"
              variant={university.isSelectedForCompare ? "default" : "outline"}
              aria-pressed={Boolean(university.isSelectedForCompare)}
              className="relative z-10 -my-1"
              onClick={() => onToggleCompare(university.id)}
            >
              {university.isSelectedForCompare ? <Check /> : <Plus />}
              Compare
            </Button>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
