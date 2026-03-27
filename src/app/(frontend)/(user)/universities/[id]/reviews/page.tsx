"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { MessageSquare, Send, Star } from "lucide-react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import type { ReadReviewDto } from "@/lib/validators/review.validator";
import type { ReadUserDto } from "@/lib/validators/user.validator";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, ApiError } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

function StarRating({
  value,
  onChange,
  readonly = false,
}: {
  value: number;
  onChange?: (v: number) => void;
  readonly?: boolean;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => {
        const star = i + 1;
        const filled = star <= (hover || value);
        return (
          <button
            key={star}
            type="button"
            disabled={readonly}
            onClick={() => onChange?.(star)}
            onMouseEnter={() => !readonly && setHover(star)}
            onMouseLeave={() => !readonly && setHover(0)}
            className={`transition-colors ${readonly ? "cursor-default" : "cursor-pointer"}`}
          >
            <Star
              className={`size-5 ${filled ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`}
            />
          </button>
        );
      })}
    </div>
  );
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
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export default function UniversityReviewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const queryClient = useQueryClient();

  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const universityQuery = useQuery({
    queryKey: ["university", id],
    queryFn: () => apiFetch<ReadUniversityDto>(`/api/universities/${id}`),
  });

  const reviewsQuery = useQuery({
    queryKey: ["reviews", { universityId: id }],
    queryFn: () => apiFetch<ReadReviewDto[]>(`/api/reviews?universityId=${id}`),
  });

  const profileQuery = useQuery({
    queryKey: ["auth", "profile", "reviews-page"],
    queryFn: fetchProfile,
    retry: false,
  });

  const submitReviewMutation = useMutation({
    mutationFn: (body: {
      universityId: string;
      rating: number;
      comment?: string;
    }) =>
      apiFetch<ReadReviewDto>("/api/reviews", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["reviews", { universityId: id }],
      });
      setNewRating(0);
      setNewComment("");
      setFormError(null);
    },
    onError: (err) => {
      setFormError(
        err instanceof Error ? err.message : "Failed to submit review",
      );
    },
  });

  const university = universityQuery.data;
  const reviews = useMemo(() => reviewsQuery.data ?? [], [reviewsQuery.data]);
  const profile = profileQuery.data;
  const isStudent = profile?.role === "Student";

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const ratingCounts = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of reviews) counts[r.rating] = (counts[r.rating] ?? 0) + 1;
    return counts;
  }, [reviews]);

  const isLoading = universityQuery.isLoading || reviewsQuery.isLoading;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={`skel-${i}`} className="h-28 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      </div>
    );
  }

  const handleSubmit = () => {
    if (newRating === 0) {
      setFormError("Please select a rating.");
      return;
    }
    setFormError(null);
    submitReviewMutation.mutate({
      universityId: id,
      rating: newRating,
      comment: newComment.trim() || undefined,
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <PageHeader
          title={`${university?.name ?? "University"} Reviews`}
          subtitle="Rating summaries and student experiences."
          badge={
            <Badge
              variant="secondary"
              className="gap-1.5 border-accent/20 bg-accent/10 text-accent"
            >
              <MessageSquare className="size-3" />
              {reviews.length} review{reviews.length !== 1 ? "s" : ""}
            </Badge>
          }
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href={`/universities/${id}`}>Back to University</Link>
            </Button>
          }
        />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Reviews List */}
        <div className="space-y-4 lg:col-span-2">
          {/* Write Review Form */}
          {isStudent ? (
            <motion.div
              className="rounded-2xl border border-primary/20 bg-linear-to-br from-primary/5 to-transparent p-5"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <h3 className="mb-3 text-sm font-semibold tracking-tight">
                Write a Review
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="mb-1.5 text-xs text-muted-foreground">
                    Your Rating
                  </p>
                  <StarRating value={newRating} onChange={setNewRating} />
                </div>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your experience (optional)..."
                  rows={3}
                  className="w-full resize-none rounded-lg border border-border/60 bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                  maxLength={2000}
                />
                <AnimatePresence>
                  {formError ? (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-xs text-destructive"
                    >
                      {formError}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
                <Button
                  onClick={handleSubmit}
                  disabled={submitReviewMutation.isPending}
                  size="sm"
                  className="gap-1.5"
                >
                  <Send className="size-3.5" />
                  {submitReviewMutation.isPending
                    ? "Submitting..."
                    : "Submit Review"}
                </Button>
              </div>
            </motion.div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border/60 bg-card/40 p-4 text-center text-sm text-muted-foreground">
              Sign in as a student to write a review.
            </div>
          )}

          {/* Review Cards */}
          {reviews.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="No Reviews Yet"
              description="Be the first to share your experience with this university."
            />
          ) : (
            <motion.div
              className="space-y-3"
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
            >
              {reviews.map((review) => (
                <motion.article
                  key={review.id}
                  variants={fadeInUp}
                  className="rounded-2xl border border-border/50 bg-card/80 p-5 shadow-sm backdrop-blur-sm transition-colors hover:bg-card/95"
                >
                  <div className="flex items-center justify-between gap-2">
                    <StarRating value={review.rating} readonly />
                    <span className="text-xs text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  {review.comment ? (
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {review.comment}
                    </p>
                  ) : (
                    <p className="mt-2 text-xs italic text-muted-foreground/60">
                      No comment provided.
                    </p>
                  )}
                </motion.article>
              ))}
            </motion.div>
          )}
        </div>

        {/* Sidebar — Rating Summary */}
        <motion.aside
          className="space-y-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {reviews.length > 0 ? (
            <div className="rounded-2xl border border-border/60 bg-linear-to-br from-amber-500/5 to-transparent p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-semibold tracking-tight">
                Rating Summary
              </h3>
              <div className="flex items-center gap-4">
                <span className="text-5xl font-bold tracking-tight">
                  {avgRating.toFixed(1)}
                </span>
                <div>
                  <StarRating value={Math.round(avgRating)} readonly />
                  <p className="mt-1 text-xs text-muted-foreground">
                    {reviews.length} review{reviews.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>

              {/* Distribution bars */}
              <div className="mt-5 space-y-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = ratingCounts[star] ?? 0;
                  const pct =
                    reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-xs">
                      <span className="flex w-8 items-center gap-0.5 text-muted-foreground">
                        {star}
                        <Star className="size-3 fill-amber-400 text-amber-400" />
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <motion.div
                          className="h-full rounded-full bg-amber-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, delay: 0.3 }}
                        />
                      </div>
                      <span className="w-6 text-right text-muted-foreground">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          {/* Quick nav */}
          <div className="rounded-2xl border border-border/60 bg-card/80 p-5 shadow-sm backdrop-blur-sm">
            <h3 className="mb-3 text-sm font-semibold tracking-tight">
              Navigate
            </h3>
            <div className="space-y-2">
              <Button
                asChild
                variant="outline"
                className="w-full justify-start border-border/50"
              >
                <Link href={`/universities/${id}`}>University Overview</Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full justify-start border-border/50"
              >
                <Link href={`/universities/${id}/courses`}>View Courses</Link>
              </Button>
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
