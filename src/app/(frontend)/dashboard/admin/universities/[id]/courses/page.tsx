"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { BookOpen } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";
import { formatDuration, formatTuitionRange } from "@/lib/utils";

interface Course {
  id: string;
  title: string;
  degreeType: string;
  durationMonths: number | null;
  tuitionMin: string | null;
  tuitionMax: string | null;
  currency: string | null;
}

export default function AdminUniversityCoursesPage() {
  const { id } = useParams<{ id: string }>();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    apiFetch<Course[]>(`/api/universities/${id}/courses`)
      .then(setCourses)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-72" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <PageHeader
        title="University Courses"
        subtitle="Manage linked courses."
        actions={
          <Badge variant="outline" className="text-sm">
            {courses.length} courses
          </Badge>
        }
      />

      {courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses"
          description="This university hasn't added any courses yet."
        />
      ) : (
        <DataTable
          data={courses}
          columns={[
            { key: "title", header: "Course" },
            {
              key: "degreeType",
              header: "Degree",
              render: (row) => (
                <Badge variant="secondary">{row.degreeType}</Badge>
              ),
            },
            {
              key: "durationMonths",
              header: "Duration",
              render: (row) => formatDuration(row.durationMonths) ?? "Not listed",
            },
            {
              key: "tuitionMin",
              header: "Tuition",
              render: (row) =>
                formatTuitionRange(
                  row.tuitionMin,
                  row.tuitionMax,
                  row.currency,
                ) ?? "Not listed",
            },
            {
              key: "actions",
              header: "",
              render: (row) => (
                <Link
                  className="text-sm font-medium text-primary hover:underline"
                  href={`/dashboard/admin/universities/${id}/courses/${row.id}`}
                >
                  Edit
                </Link>
              ),
            },
          ]}
        />
      )}
    </motion.div>
  );
}

