"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { MessageSquare, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  student?: { username: string };
}

export default function UniversityReviewsPage() {
  const { user, loading: authLoading } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const uniId = (user as Record<string, unknown>)?.university
    ? ((user as Record<string, unknown>).university as { id: string }).id
    : null;

  useEffect(() => {
    if (!uniId) return;
    apiFetch<Review[]>(`/api/reviews?universityId=${uniId}`)
      .then(setReviews)
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Failed to load reviews"),
      )
      .finally(() => setFetching(false));
  }, [uniId]);

  const loading = authLoading || (Boolean(uniId) && fetching);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  return (
    <div className="space-y-6">
      <PageHeader
        title="University Reviews"
        subtitle={`${reviews.length} review${reviews.length !== 1 ? "s" : ""} · Average ${avgRating}/5`}
      />

      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No reviews yet"
          description="Students haven't left any reviews for your university."
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-3"
        >
          {reviews.map((review) => (
            <motion.div key={review.id} variants={fadeInUp}>
              <Card className="border-border bg-card">
                <CardContent className="flex flex-col gap-2 p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">
                      {review.student?.username ?? "Anonymous"}
                    </span>
                    <div className="flex items-center gap-1 text-star">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`size-4 ${i < review.rating ? "fill-current" : "opacity-25"}`}
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-muted-foreground">
                      {review.comment}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground/60">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}

