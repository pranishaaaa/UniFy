"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Award,
  DollarSign,
  CheckCircle2,
  Sparkles,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/shared/empty-state";
import { apiFetch } from "@/lib/api";
import { fadeInUp, fadeInLeft, staggerContainer } from "@/lib/motion";

type Scholarship = {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  eligibility?: string | null;
  amount?: number | string | null;
  createdAt: string;
};

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <Skeleton className="mb-4 h-5 w-24" />
      <Skeleton className="mb-6 h-48 rounded-2xl" />
      <Skeleton className="h-40 rounded-xl" />
    </div>
  );
}

export default function ScholarshipDetailPage() {
  const params = useParams<{
    id: string;
    courseId: string;
    scholarshipId: string;
  }>();
  const router = useRouter();
  const [scholarship, setScholarship] = useState<Scholarship | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!params?.scholarshipId) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<Scholarship>(
          `/api/scholarships/${params.scholarshipId}`,
        );
        if (!cancelled) setScholarship(data);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params?.scholarshipId]);

  if (loading) return <DetailSkeleton />;
  if (error || !scholarship) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <EmptyState
          icon={Award}
          title="Scholarship not found"
          description="This scholarship doesn't exist or the feature is not yet available."
          action={
            <Button variant="outline" onClick={() => router.back()}>
              Go Back
            </Button>
          }
        />
      </div>
    );
  }

  const formatAmount = (amount?: number | string | null) => {
    if (amount == null) return null;
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    if (isNaN(num)) return null;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const formatted = formatAmount(scholarship.amount);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Back */}
      <motion.div variants={fadeInLeft} initial="hidden" animate="visible">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 gap-1.5 text-muted-foreground"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" />
          Back to Scholarships
        </Button>
      </motion.div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-6"
      >
        {/* Hero Card */}
        <motion.div variants={fadeInUp}>
          <Card className="relative overflow-hidden border-border">
            <CardContent className="p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <Badge variant="secondary" className="mb-3 gap-1">
                    <Award className="size-3" />
                    Scholarship
                  </Badge>
                  <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                    {scholarship.title}
                  </h1>
                </div>
                {formatted && (
                  <div className="flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/10 px-5 py-3">
                    <DollarSign className="size-5 text-primary" />
                    <span className="text-2xl font-semibold text-primary">
                      {formatted}
                    </span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Description */}
        {scholarship.description && (
          <motion.div variants={fadeInUp}>
            <Card className="border-border bg-card">
              <CardContent className="p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                    <Info className="size-5" />
                  </div>
                  <h2 className="font-semibold">Description</h2>
                </div>
                <Separator className="mb-4" />
                <p className="leading-relaxed text-muted-foreground">
                  {scholarship.description}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Eligibility */}
        {scholarship.eligibility && (
          <motion.div variants={fadeInUp}>
            <Card className="border-border bg-card">
              <CardContent className="p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                    <Sparkles className="size-5" />
                  </div>
                  <h2 className="font-semibold">Eligibility</h2>
                </div>
                <Separator className="mb-4" />
                <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-4">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {scholarship.eligibility}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
