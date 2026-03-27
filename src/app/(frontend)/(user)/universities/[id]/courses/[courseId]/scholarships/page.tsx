"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Award,
  ArrowLeft,
  DollarSign,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { apiFetch } from "@/lib/api";
import {
  fadeInUp,
  fadeInLeft,
  staggerContainer,
  cardHover,
} from "@/lib/motion";

type Scholarship = {
  id: string;
  courseId: string;
  title: string;
  description?: string | null;
  eligibility?: string | null;
  amount?: number | string | null;
  createdAt: string;
};

function ScholarshipsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-48 rounded-2xl" />
      ))}
    </div>
  );
}

export default function ScholarshipsPage() {
  const params = useParams<{ id: string; courseId: string }>();
  const router = useRouter();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [notImplemented, setNotImplemented] = useState(false);

  useEffect(() => {
    if (!params?.courseId) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch(
          `/api/scholarships?courseId=${params.courseId}`,
        );
        if (!cancelled) setScholarships(Array.isArray(data) ? data : []);
      } catch (err: unknown) {
        if (!cancelled) {
          const status = (err as { status?: number })?.status;
          if (status === 501) setNotImplemented(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params?.courseId]);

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

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Back */}
      <motion.div variants={fadeInLeft} initial="hidden" animate="visible">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 gap-1.5 text-muted-foreground"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" />
          Back to Course
        </Button>
      </motion.div>

      <PageHeader
        title="Scholarships"
        subtitle="Funding opportunities for this program."
        badge={
          !loading && scholarships.length > 0 ? (
            <Badge variant="secondary" className="gap-1">
              <Award className="size-3" />
              {scholarships.length} Available
            </Badge>
          ) : undefined
        }
      />

      {loading ? (
        <ScholarshipsSkeleton />
      ) : notImplemented || scholarships.length === 0 ? (
        <EmptyState
          icon={Award}
          title={notImplemented ? "Coming Soon" : "No scholarships available"}
          description={
            notImplemented
              ? "Scholarship information is being prepared and will be available soon."
              : "There are no scholarships listed for this course at the moment."
          }
        />
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {scholarships.map((s) => {
            const formatted = formatAmount(s.amount);
            return (
              <motion.div key={s.id} variants={fadeInUp}>
                <motion.div
                  variants={cardHover}
                  initial="rest"
                  whileHover="hover"
                  whileTap="tap"
                >
                  <Link
                    href={`/universities/${params?.id}/courses/${params?.courseId}/scholarships/${s.id}`}
                  >
                    <Card className="group relative cursor-pointer overflow-hidden border-border/50 bg-card/80 backdrop-blur-sm transition-colors hover:border-primary/30">
                      <CardContent className="p-5">
                        {formatted && (
                          <div className="mb-3 flex items-center gap-1.5">
                            <DollarSign className="size-4 text-emerald-500" />
                            <span className="text-xl font-bold text-emerald-500">
                              {formatted}
                            </span>
                          </div>
                        )}
                        <h3 className="line-clamp-2 font-semibold text-foreground">
                          {s.title}
                        </h3>
                        {s.description && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {s.description}
                          </p>
                        )}
                        {s.eligibility && (
                          <Badge
                            variant="outline"
                            className="mt-3 gap-1 text-xs"
                          >
                            <Sparkles className="size-3" />
                            {s.eligibility.length > 40
                              ? s.eligibility.slice(0, 40) + "..."
                              : s.eligibility}
                          </Badge>
                        )}
                        <div className="mt-3 flex items-center text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
                          View details
                          <ChevronRight className="ml-0.5 size-3.5" />
                        </div>
                      </CardContent>
                      <div className="absolute bottom-0 left-0 h-0.5 w-full bg-linear-to-r from-emerald-500 to-teal-500 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Card>
                  </Link>
                </motion.div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
}
