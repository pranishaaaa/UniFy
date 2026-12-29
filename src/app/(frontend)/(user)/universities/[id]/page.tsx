"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  BookOpen,
  ExternalLink,
  GraduationCap,
  MapPin,
  MessageSquare,
  Star,
} from "lucide-react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import type { ReadReviewDto } from "@/lib/validators/review.validator";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";
import { formatLocation } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

type ChatEnvelope = {
  version: 1;
  algorithm: string;
  senderDeviceId: string;
  ciphertext: string;
  nonce: string;
  wrappedKeys: Array<{
    recipientUserId: string;
    encryptedMessageKey: string;
  }>;
  createdAtClient: string;
};

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function createEnvelope(
  plainText: string,
  senderDeviceId: string,
  recipientUserId: string,
): ChatEnvelope {
  return {
    version: 1,
    algorithm: "aes-256-gcm",
    senderDeviceId,
    ciphertext: toBase64(plainText),
    nonce: toBase64(crypto.randomUUID()),
    wrappedKeys: [
      {
        recipientUserId,
        encryptedMessageKey: toBase64("temp-key"),
      },
    ],
    createdAtClient: new Date().toISOString(),
  };
}

export default function UniversityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const [chatActionError, setChatActionError] = useState<string | null>(null);

  const universityQuery = useQuery({
    queryKey: ["university", id],
    queryFn: () => apiFetch<ReadUniversityDto>(`/api/universities/${id}`),
  });

  const coursesQuery = useQuery({
    queryKey: ["university", id, "courses"],
    queryFn: () => apiFetch<ReadCourseDto[]>(`/api/universities/${id}/courses`),
  });

  const reviewsQuery = useQuery({
    queryKey: ["reviews", { universityId: id }],
    queryFn: () => apiFetch<ReadReviewDto[]>(`/api/reviews?universityId=${id}`),
  });

  const university = universityQuery.data;
  const courses = useMemo(() => coursesQuery.data ?? [], [coursesQuery.data]);
  const reviews = useMemo(() => reviewsQuery.data ?? [], [reviewsQuery.data]);

  const avgRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }, [reviews]);

  const heroImage =
    university?.photos?.[0] || "/photo-1541339907198-e08756dedf3f.avif";
  const isLoading =
    universityQuery.isLoading ||
    coursesQuery.isLoading ||
    reviewsQuery.isLoading;
  const fetchError =
    universityQuery.error ?? coursesQuery.error ?? reviewsQuery.error;

  const startChatMutation = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error("Login as a student to start a chat.");
      }

      if (user.role !== "Student") {
        throw new Error("Only students can initiate chats with universities.");
      }

      if (!university) {
        throw new Error("University details are unavailable.");
      }

      const encryptedMessage = createEnvelope(
        `Hi, I would like to know more about ${university.name}.`,
        `web-${user.id}`,
        university.userId,
      );

      const payload = await apiFetch<{ chat: { id: string } }>("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          universityId: university.id,
          encryptedMessage,
        }),
      });

      return payload.chat.id;
    },
    onSuccess: (chatId) => {
      router.push(`/chat/${chatId}`);
    },
  });

  const handleStartChat = async () => {
    try {
      setChatActionError(null);
      await startChatMutation.mutateAsync();
    } catch (err) {
      setChatActionError(
        err instanceof Error ? err.message : "Failed to start chat",
      );
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-72 w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="grid grid-cols-3 gap-3 pt-4">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
          </div>
          <div className="space-y-3">
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (fetchError || !university) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={GraduationCap}
          title="University Not Found"
          description={
            fetchError instanceof Error
              ? fetchError.message
              : "The university you're looking for doesn't exist or has been removed."
          }
          action={
            <Button asChild variant="outline">
              <Link href="/universities">Browse Universities</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8">
      {/* ─── Hero Banner ─── */}
      <motion.section
        className="relative overflow-hidden rounded-2xl border border-border"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <div className="relative h-80">
          <Image
            src={heroImage}
            alt={university.name}
            fill
            priority
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />

          {/* Overlay content */}
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  {university.name}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-white/80">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-4" />
                    {formatLocation(university.location)}
                  </span>
                  {reviews.length > 0 ? (
                    <span className="flex items-center gap-1.5">
                      <Star className="size-4 fill-star text-star" />
                      {avgRating.toFixed(1)} ({reviews.length} reviews)
                    </span>
                  ) : null}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  className="bg-white/15 text-white hover:bg-white/25"
                  disabled={startChatMutation.isPending}
                  onClick={handleStartChat}
                >
                  <MessageSquare className="size-4" />
                  {startChatMutation.isPending
                    ? "Opening chat…"
                    : "Message university"}
                </Button>
                <Button
                  asChild
                  className="bg-white text-secondary-950 hover:bg-secondary-100"
                >
                  <Link href={`/universities/${id}/courses`}>
                    <BookOpen className="size-4" />
                    See programs
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {chatActionError ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm font-medium text-destructive">
          {chatActionError}
        </p>
      ) : null}

      {/* ─── Content Grid ─── */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <motion.div
          className="space-y-6 lg:col-span-2"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Overview */}
          <motion.article
            variants={fadeInUp}
            className="rounded-xl border border-border bg-card p-6"
          >
            <h2 className="text-lg font-semibold tracking-tight">Overview</h2>
            {university.description ? (
              <p className="mt-3 leading-relaxed text-muted-foreground">
                {university.description}
              </p>
            ) : (
              <p className="mt-3 text-sm italic text-muted-foreground">
                No description available for this university.
              </p>
            )}
          </motion.article>

          {/* Photos gallery */}
          {university.photos.length > 1 ? (
            <motion.div variants={fadeInUp} className="space-y-3">
              <h2 className="text-lg font-semibold tracking-tight">Photos</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {university.photos.slice(0, 6).map((photo, i) => (
                  <div
                    key={`photo-${i}`}
                    className="relative aspect-video overflow-hidden rounded-xl border border-border"
                  >
                    <Image
                      src={photo}
                      alt={`${university.name} photo ${i + 1}`}
                      fill
                      className="object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          ) : null}

          {/* Recent Reviews Preview */}
          {reviews.length > 0 ? (
            <motion.div variants={fadeInUp} className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold tracking-tight">
                  Recent Reviews
                </h2>
                <Button asChild variant="ghost" size="sm" className="gap-1.5">
                  <Link href={`/universities/${id}/reviews`}>
                    View all
                    <ExternalLink className="size-3" />
                  </Link>
                </Button>
              </div>
              <div className="space-y-3">
                {reviews.slice(0, 3).map((review) => (
                  <div
                    key={review.id}
                    className="rounded-xl border border-border bg-card p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex text-star">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`size-3.5 ${i < review.rating ? "fill-current" : "text-muted-foreground/30"}`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {review.comment ? (
                      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                        {review.comment}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </motion.div>
          ) : null}
        </motion.div>

        {/* Sidebar */}
        <motion.aside
          className="space-y-4"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Quick Links */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-3 text-sm font-semibold tracking-tight">
              Explore
            </h3>
            <div className="space-y-2">
              <Button
                asChild
                variant="outline"
                className="w-full justify-start gap-2 border-border"
              >
                <Link href={`/universities/${id}/courses`}>
                  <GraduationCap className="size-4 text-primary" />
                  Courses
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {courses.length}
                  </Badge>
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="w-full justify-start gap-2 border-border"
              >
                <Link href={`/universities/${id}/reviews`}>
                  <MessageSquare className="size-4 text-primary" />
                  Reviews
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {reviews.length}
                  </Badge>
                </Link>
              </Button>
            </div>
          </div>

          {/* Rating Summary */}
          {reviews.length > 0 ? (
            <div className="rounded-xl border border-border bg-card p-5">
              <h3 className="mb-3 text-sm font-semibold tracking-tight">
                Rating Overview
              </h3>
              <div className="flex items-center gap-3">
                <span className="text-4xl font-semibold tracking-tight">
                  {avgRating.toFixed(1)}
                </span>
                <div>
                  <div className="flex text-star">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`size-4 ${i < Math.round(avgRating) ? "fill-current" : "text-muted-foreground/30"}`}
                      />
                    ))}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {reviews.length} review{reviews.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              {/* Rating distribution */}
              <div className="mt-4 space-y-1.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = reviews.filter((r) => r.rating === star).length;
                  const pct =
                    reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 text-xs">
                      <span className="w-3 text-muted-foreground">{star}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-star transition-all duration-500"
                          style={{ width: `${pct}%` }}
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

          {/* Info card */}
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-3 text-sm font-semibold tracking-tight">
              Details
            </h3>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Location</dt>
                <dd className="mt-0.5 font-medium">{formatLocation(university.location)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Status</dt>
                <dd className="mt-0.5">
                  <Badge
                    variant={university.isApproved ? "default" : "secondary"}
                  >
                    {university.isApproved ? "Approved" : "Pending"}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Listed Since</dt>
                <dd className="mt-0.5 font-medium">
                  {new Date(university.createdAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                  })}
                </dd>
              </div>
            </dl>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
