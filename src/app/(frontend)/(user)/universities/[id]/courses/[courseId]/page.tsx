"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  GraduationCap,
  Clock,
  CreditCard,
  BookOpen,
  ArrowLeft,
  Award,
  FileText,
  Layers,
  Send,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { EmptyState } from "@/components/shared/empty-state";
import { apiFetch } from "@/lib/api";
import {
  fadeInUp,
  fadeInLeft,
  staggerContainer,
  cardHover,
} from "@/lib/motion";
import { formatDuration, formatTuitionRange } from "@/lib/utils";

type Course = {
  id: string;
  universityId: string;
  title: string;
  field: string | null;
  totalCredits: number | null;
  code: string;
  degreeType: "Bachelor" | "Master" | "PhD";
  durationMonths: number | null;
  tuitionMin?: number | string | null;
  tuitionMax?: number | string | null;
  currency?: string | null;
  createdAt: string;
};

/** One sentence from the facts we have. Missing ones are left out. */
function describeCourse({ degreeType, field, durationMonths, totalCredits }: Course) {
  const level = degreeType === "PhD" ? degreeType : degreeType.toLowerCase();
  const length = formatDuration(durationMonths);
  const details = [
    length ? `takes ${length}` : null,
    totalCredits ? `is worth ${totalCredits} credits` : null,
  ].filter(Boolean);

  return (
    `A ${level} program${field ? ` in ${field}` : ""}` +
    `${details.length > 0 ? ` that ${details.join(" and ")}` : ""}.`
  );
}

function CourseDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <Skeleton className="mb-4 h-5 w-32" />
      <Skeleton className="mb-2 h-48 w-full rounded-2xl" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default function CourseDetailPage() {
  const params = useParams<{ id: string; courseId: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!params?.courseId) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await apiFetch<Course>(`/api/courses/${params.courseId}`);
        if (!cancelled) setCourse(data);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params?.courseId]);

  if (loading) return <CourseDetailSkeleton />;
  if (error || !course) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-16">
        <EmptyState
          icon={BookOpen}
          title="Course not found"
          description="The course you're looking for doesn't exist or has been removed."
          action={
            <Button variant="outline" onClick={() => router.back()}>
              Go back
            </Button>
          }
        />
      </div>
    );
  }

  const basePath = `/universities/${params?.id}/courses/${params?.courseId}`;
  const stats = [
    {
      icon: GraduationCap,
      label: "Degree Type",
      value: course.degreeType,
    },
    {
      icon: Clock,
      label: "Duration",
      value: formatDuration(course.durationMonths) ?? "Not listed",
    },
    {
      icon: CreditCard,
      label: "Tuition",
      value:
        formatTuitionRange(
          course.tuitionMin,
          course.tuitionMax,
          course.currency,
        ) ?? "Not published",
    },
    {
      icon: Layers,
      label: "Total Credits",
      value: course.totalCredits?.toString() ?? "Not listed",
    },
  ];

  const quickNav = [
    {
      icon: BookOpen,
      label: "Modules",
      description: "Semesters and credits",
      href: `${basePath}/modules`,
    },
    {
      icon: Award,
      label: "Scholarships",
      description: "Explore funding opportunities",
      href: `${basePath}/scholarships`,
    },
    {
      icon: Send,
      label: "Apply Now",
      description: "Start your application",
      href: `${basePath}/apply`,
      primary: true,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      {/* Back link */}
      <motion.div variants={fadeInLeft} initial="hidden" animate="visible">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 gap-1.5 text-muted-foreground"
          onClick={() => router.back()}
        >
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </motion.div>

      {/* Hero Banner */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="mt-2"
      >
        <div>
          <div className="mb-3 flex items-center gap-3">
            <Badge>{course.degreeType}</Badge>
            <span className="text-sm text-muted-foreground">{course.code}</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            {describeCourse(course)}
          </p>
        </div>
      </motion.div>

      {/* Bento Stats Grid */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        {stats.map((stat) => (
          <motion.div key={stat.label} variants={fadeInUp}>
            <Card className="group relative overflow-hidden border-border bg-card transition-colors hover:border-primary/30">
              <CardContent className="p-5">
                <p className="text-sm text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                  {stat.value}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Program Overview */}
      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.2 }}
        className="mt-8"
      >
        <Card className="border-border bg-card">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                <FileText className="size-5" />
              </div>
              <h2 className="text-xl font-semibold">
                Before you apply
              </h2>
            </div>
            <Separator className="my-4" />
            <p className="leading-relaxed text-muted-foreground">
              This listing covers the basics. Check the modules, entry
              requirements and current fees with the university before you
              apply.
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Navigation */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mt-8 grid gap-4 sm:grid-cols-3"
      >
        {quickNav.map((item) => (
          <motion.div key={item.label} variants={fadeInUp}>
            <motion.div
              variants={cardHover}
              initial="rest"
              whileHover="hover"
              whileTap="tap"
            >
              <Link href={item.href}>
                <Card
                  className={`group cursor-pointer border-border transition-colors ${
                    item.primary
                      ? "border-primary/40 bg-primary/5 hover:border-primary/60"
                      : "bg-card hover:border-primary/30"
                  }`}
                >
                  <CardContent className="flex items-center gap-4 p-5">
                    <div
                      className={`rounded-xl p-3 ${
                        item.primary
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                      } transition-colors`}
                    >
                      <item.icon className="size-5" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                    <ChevronRight className="size-4 text-muted-foreground/50 transition-transform group-hover:translate-x-1" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
