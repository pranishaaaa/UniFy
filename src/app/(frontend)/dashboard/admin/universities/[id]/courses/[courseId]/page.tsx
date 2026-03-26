"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  DollarSign,
  GraduationCap,
  Layers,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

interface CourseDetail {
  id: string;
  universityId: string;
  title: string;
  code: string;
  totalCredits: number;
  degreeType: string;
  durationMonths: number;
  tuitionMin: string | null;
  tuitionMax: string | null;
  currency: string | null;
  createdAt: string;
}

export default function AdminCourseDetailPage() {
  const { id, courseId } = useParams<{ id: string; courseId: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId) return;
    apiFetch<CourseDetail>(`/api/courses/${courseId}`)
      .then(setCourse)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [courseId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-12 w-80" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Course Not Found"
          subtitle="This course doesn't exist or has been deleted."
        />
      </div>
    );
  }

  const tuition =
    course.tuitionMin || course.tuitionMax
      ? `${course.currency ?? "USD"} ${course.tuitionMin ? Number(course.tuitionMin).toLocaleString() : "—"} – ${course.tuitionMax ? Number(course.tuitionMax).toLocaleString() : "—"}`
      : null;

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() =>
          router.push(`/dashboard/admin/universities/${id}/courses`)
        }
      >
        <ArrowLeft className="mr-1 size-4" /> Back to courses
      </Button>

      <PageHeader
        title={course.title}
        subtitle={`Course code: ${course.code}`}
        badge={<Badge variant="secondary">{course.degreeType}</Badge>}
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-6 md:grid-cols-2"
      >
        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="size-5 text-primary" />
                Course Info
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <GraduationCap className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Credits:</span>
                <span className="font-medium">{course.totalCredits}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Duration:</span>
                <span className="font-medium">
                  {course.durationMonths} months
                </span>
              </div>
              {tuition && (
                <div className="flex items-center gap-2">
                  <DollarSign className="size-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">Tuition:</span>
                  <span className="font-medium">{tuition}</span>
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                Created{" "}
                {new Date(course.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button asChild variant="outline" className="w-full justify-start">
                <Link
                  href={`/dashboard/admin/universities/${id}/courses/${courseId}/modules`}
                >
                  <Layers className="mr-2 size-4" /> Modules
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full justify-start">
                <Link
                  href={`/dashboard/admin/universities/${id}/courses/${courseId}/scholarships`}
                >
                  <Award className="mr-2 size-4" /> Scholarships
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
