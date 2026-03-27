"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { BookOpen, GraduationCap, Search } from "lucide-react";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";
import type { ReadCourseDto } from "@/lib/validators/course.validator";
import { CourseCard } from "@/components/cards/course-card";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api";
import { fadeInUp, staggerContainer } from "@/lib/motion";

const DEGREE_TYPES = ["All", "Bachelor", "Master", "PhD"] as const;
type DegreeFilter = (typeof DEGREE_TYPES)[number];

export default function UniversityCoursesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [search, setSearch] = useState("");
  const [degreeFilter, setDegreeFilter] = useState<DegreeFilter>("All");

  const universityQuery = useQuery({
    queryKey: ["university", id],
    queryFn: () => apiFetch<ReadUniversityDto>(`/api/universities/${id}`),
  });

  const coursesQuery = useQuery({
    queryKey: ["university", id, "courses"],
    queryFn: () => apiFetch<ReadCourseDto[]>(`/api/universities/${id}/courses`),
  });

  const university = universityQuery.data;
  const allCourses = useMemo(
    () => coursesQuery.data ?? [],
    [coursesQuery.data],
  );

  const filtered = useMemo(() => {
    return allCourses.filter((c) => {
      const matchesDegree =
        degreeFilter === "All" || c.degreeType === degreeFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q);
      return matchesDegree && matchesSearch;
    });
  }, [allCourses, degreeFilter, search]);

  const isLoading = universityQuery.isLoading || coursesQuery.isLoading;
  const queryError = (universityQuery.error ?? coursesQuery.error) as Error | null;

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={`skel-${i}`}
              className="space-y-3 rounded-2xl border border-border/50 bg-card/60 p-4"
            >
              <Skeleton className="h-1 w-full" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <PageHeader
          title={`${university?.name ?? "University"} Courses`}
          subtitle="Compare duration, degree type, and tuition ranges."
          badge={
            <Badge
              variant="secondary"
              className="gap-1.5 border-primary/20 bg-primary/10 text-primary"
            >
              <BookOpen className="size-3" />
              {filtered.length} course{filtered.length !== 1 ? "s" : ""}
            </Badge>
          }
          actions={
            <Button asChild variant="outline" size="sm">
              <Link href={`/universities/${id}`}>Back to University</Link>
            </Button>
          }
        />
      </motion.div>

      {queryError && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {queryError.message}
        </p>
      )}

      {/* Filters */}
      <motion.div
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-9 pl-9"
          />
        </div>

        <div className="flex rounded-lg border border-border/60 bg-muted/50 p-1">
          {DEGREE_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setDegreeFilter(type)}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-all",
                degreeFilter === type
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {type === "All" ? null : <GraduationCap className="size-3.5" />}
              {type}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Courses Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No Courses Found"
          description={
            allCourses.length === 0
              ? "This university hasn't listed any courses yet."
              : "No courses match your current search and filter criteria."
          }
        />
      ) : (
        <motion.div
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {filtered.map((course) => (
            <motion.div key={course.id} variants={fadeInUp}>
              <CourseCard course={course} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
