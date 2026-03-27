"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  BookOpen,
  Clock,
  CreditCard,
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
  title: string;
  code: string;
  degreeType: string;
  durationMonths: number;
  totalCredits: number | null;
  tuitionMin: number | null;
  tuitionMax: number | null;
  currency: string | null;
  createdAt: string;
}

export default function UniversityCourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<CourseDetail>(`/api/courses/${id}`)
      .then(setCourse)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-48" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Course Not Found"
          subtitle="This course may have been removed."
        />
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  const tuition =
    course.tuitionMin != null
      ? `${course.currency ?? "€"}${course.tuitionMin.toLocaleString()}${course.tuitionMax ? ` – ${course.currency ?? "€"}${course.tuitionMax.toLocaleString()}` : ""}`
      : "Not specified";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Detail"
        subtitle={course.title}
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
                Course Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div>
                <span className="text-muted-foreground">Code:</span>{" "}
                <Badge variant="outline">{course.code}</Badge>
              </div>
              <div className="flex items-center gap-2">
                <GraduationCap className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Degree:</span>{" "}
                <span className="font-medium">{course.degreeType}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Duration:</span>{" "}
                <span className="font-medium">{course.durationMonths} months</span>
              </div>
              {course.totalCredits != null && (
                <div className="flex items-center gap-2">
                  <Layers className="size-3.5 text-muted-foreground" />
                  <span className="text-muted-foreground">Credits:</span>{" "}
                  <span className="font-medium">{course.totalCredits}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <CreditCard className="size-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Tuition:</span>{" "}
                <span className="font-medium">{tuition}</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <Card className="border-border/60 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-lg">Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button asChild variant="outline">
                <Link href={`/dashboard/university/courses/${id}/modules`}>
                  <Layers className="mr-2 size-4" />
                  Modules
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/dashboard/university/courses/${id}/scholarships`}>
                  <Award className="mr-2 size-4" />
                  Scholarships
                </Link>
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}

