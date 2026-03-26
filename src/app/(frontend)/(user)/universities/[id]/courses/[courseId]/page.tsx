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
  scaleIn,
} from "@/lib/motion";

type Course = {
  id: string;
  universityId: string;
  title: string;
  totalCredits: number;
  code: string;
  degreeType: "Bachelor" | "Master" | "PhD";
  durationMonths: number;
  tuitionMin?: number | null;
  tuitionMax?: number | null;
  currency?: string | null;
  createdAt: string;
};

const degreeColors: Record<string, string> = {
  Bachelor: "from-blue-500 to-cyan-500",
  Master: "from-violet-500 to-purple-500",
  PhD: "from-amber-500 to-orange-500",
};

const degreeBadgeVariant: Record<string, "default" | "secondary" | "outline"> =
  {
    Bachelor: "default",
    Master: "secondary",
    PhD: "outline",
  };

function CourseDetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8">
      <Skeleton className="mb-4 h-5 w-32" />
      <Skeleton className="mb-2 h-48 w-full rounded-3xl" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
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
        const data = await apiFetch(`/api/courses/${params.courseId}`);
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
              Go Back
            </Button>
          }
        />
      </div>
    );
  }

  const basePath = `/universities/${params?.id}/courses/${params?.courseId}`;
  const gradientClass =
    degreeColors[course.degreeType] ?? "from-primary to-accent";
  const currency = course.currency ?? "USD";

  const formatTuition = (min?: number | null, max?: number | null) => {
    if (min == null && max == null) return "Contact for pricing";
    const fmt = (v: number) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(v);
    if (min != null && max != null) return `${fmt(min)} – ${fmt(max)}`;
    return fmt((min ?? max)!);
  };

  const stats = [
    {
      icon: GraduationCap,
      label: "Degree Type",
      value: course.degreeType,
      color: "text-blue-500",
    },
    {
      icon: Clock,
      label: "Duration",
      value: `${course.durationMonths} months`,
      color: "text-emerald-500",
    },
    {
      icon: CreditCard,
      label: "Tuition",
      value: formatTuition(course.tuitionMin, course.tuitionMax),
      color: "text-violet-500",
    },
    {
      icon: Layers,
      label: "Total Credits",
      value: course.totalCredits.toString(),
      color: "text-amber-500",
    },
  ];

  const quickNav = [
    {
      icon: BookOpen,
      label: "Modules",
      description: "View semester structure & module details",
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
        className={`relative overflow-hidden rounded-3xl bg-linear-to-br ${gradientClass} p-8 text-white shadow-xl md:p-12`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.15),transparent_60%)]" />
        <div className="relative z-10">
          <div className="mb-3 flex items-center gap-3">
            <Badge
              variant={degreeBadgeVariant[course.degreeType]}
              className="border-white/30 bg-white/20 text-white backdrop-blur-sm"
            >
              {course.degreeType}
            </Badge>
            <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-medium backdrop-blur-sm">
              {course.code}
            </span>
          </div>
          <h1 className="font-sora text-3xl font-bold tracking-tight md:text-4xl">
            {course.title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80">
            A {course.durationMonths}-month {course.degreeType.toLowerCase()}{" "}
            program offering {course.totalCredits} credits of comprehensive
            coursework.
          </p>
        </div>
      </motion.div>

      {/* Bento Stats Grid */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {stats.map((stat) => (
          <motion.div key={stat.label} variants={fadeInUp}>
            <Card className="group relative overflow-hidden border-border/50 bg-card/80 backdrop-blur-sm transition-colors hover:border-primary/30">
              <CardContent className="p-5">
                <div
                  className={`mb-3 inline-flex rounded-xl bg-background p-2.5 ${stat.color}`}
                >
                  <stat.icon className="size-5" />
                </div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  {stat.label}
                </p>
                <p className="mt-1 text-lg font-bold tracking-tight text-foreground">
                  {stat.value}
                </p>
              </CardContent>
              <div
                className={`absolute bottom-0 left-0 h-0.5 w-full bg-linear-to-r ${gradientClass} opacity-0 transition-opacity group-hover:opacity-100`}
              />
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
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                <FileText className="size-5" />
              </div>
              <h2 className="font-sora text-xl font-semibold">
                Program Overview
              </h2>
            </div>
            <Separator className="my-4" />
            <p className="leading-relaxed text-muted-foreground">
              This {course.degreeType.toLowerCase()} program spans{" "}
              {course.durationMonths} months across structured modules totaling{" "}
              {course.totalCredits} credits. Students will develop expertise
              through coursework, practical projects, and assessments designed
              to build professional competency.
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
                  className={`group cursor-pointer border-border/50 transition-colors ${
                    item.primary
                      ? "border-primary/40 bg-primary/5 hover:border-primary/60"
                      : "bg-card/80 hover:border-primary/30"
                  } backdrop-blur-sm`}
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
