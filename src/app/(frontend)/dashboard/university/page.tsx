"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ClipboardList,
  FileText,
  GraduationCap,
  MessageCircle,
  Star,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface Application {
  id: string;
  applicantFullName: string | null;
  status: string;
  createdAt: string;
  course: {
    title: string;
    degreeType: string;
    university: { id: string; name: string };
  };
}

interface Review {
  id: string;
  rating: number;
}

interface Course {
  id: string;
}

export default function UniversityDashboardHomePage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const uniId = (user as Record<string, unknown>)?.university
    ? ((user as Record<string, unknown>).university as { id: string }).id
    : null;
  const uniName = (user as Record<string, unknown>)?.university
    ? ((user as Record<string, unknown>).university as { name: string }).name
    : "University";

  useEffect(() => {
    if (!uniId) return;
    let failures = 0;
    Promise.all([
      apiFetch<Application[]>("/api/applications").catch(() => {
        failures++;
        return [];
      }),
      apiFetch<Course[]>(`/api/universities/${uniId}/courses`).catch(() => {
        failures++;
        return [];
      }),
      apiFetch<Review[]>(`/api/reviews?universityId=${uniId}`).catch(() => {
        failures++;
        return [];
      }),
    ])
      .then(([apps, crs, revs]) => {
        setApplications(apps);
        setCourses(crs);
        setReviews(revs);
        if (failures > 0)
          setError(
            "Some data couldn\u2019t be loaded. Results may be incomplete.",
          );
      })
      .finally(() => setLoading(false));
  }, [uniId]);

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-5 w-96" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const pending = applications.filter((a) => a.status === "Pending").length;
  const avgReview =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back, ${uniName}`}
        subtitle="Track admissions, courses, and reputation signals."
      />

      {error && (
        <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 px-3 py-2 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
          {error}
        </div>
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <motion.div variants={fadeInUp}>
          <StatCard
            label="Total Applications"
            value={applications.length}
            icon={ClipboardList}
          />
        </motion.div>
        <motion.div variants={fadeInUp}>
          <StatCard label="Pending" value={pending} icon={FileText} />
        </motion.div>
        <motion.div variants={fadeInUp}>
          <StatCard
            label="Active Courses"
            value={courses.length}
            icon={GraduationCap}
          />
        </motion.div>
        <motion.div variants={fadeInUp}>
          <StatCard label="Average Review" value={avgReview} icon={Star} />
        </motion.div>
      </motion.div>

      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Applications</CardTitle>
            <Link
              href="/dashboard/university/applications"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {applications.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No applications yet.
              </p>
            ) : (
              applications.slice(0, 5).map((app) => (
                <article
                  key={app.id}
                  className="flex items-center justify-between rounded-xl bg-muted/50 p-3"
                >
                  <div>
                    <p className="font-medium">{app.course.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(app.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </article>
              ))
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={fadeInUp} initial="hidden" animate="visible">
        <Card className="border-border/60 bg-linear-to-br from-primary/5 to-transparent">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-lg">Student Messages</CardTitle>
            <Link
              href="/chat"
              className="text-sm font-medium text-primary hover:underline"
            >
              Open chat inbox
            </Link>
          </CardHeader>
          <CardContent>
            <Link
              href="/chat"
              className="inline-flex items-center gap-2 rounded-lg border border-border/60 bg-background/80 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <MessageCircle className="size-4 text-primary" />
              Reply to student conversations
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
