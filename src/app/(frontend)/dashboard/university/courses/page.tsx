"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";

interface Course {
  id: string;
  title: string;
  degreeType: string;
  durationMonths: number;
  totalCredits: number | null;
}

export default function UniversityCoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const uniId = (user as Record<string, unknown>)?.university
    ? ((user as Record<string, unknown>).university as { id: string }).id
    : null;

  useEffect(() => {
    if (!uniId) {
      setLoading(false);
      return;
    }
    apiFetch<Course[]>(`/api/universities/${uniId}/courses`)
      .then(setCourses)
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Failed to load courses"),
      )
      .finally(() => setLoading(false));
  }, [uniId]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Courses"
        subtitle="Manage your course catalog and content."
      />
      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {!loading && courses.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No courses"
          description="You haven't added any courses yet."
        />
      ) : (
        <DataTable
          loading={loading}
          data={courses as unknown as Record<string, unknown>[]}
          columns={[
            { key: "title", header: "Name" },
            {
              key: "degreeType",
              header: "Degree",
              render: (row) => (
                <Badge variant="secondary">
                  {row.degreeType as string}
                </Badge>
              ),
            },
            {
              key: "durationMonths",
              header: "Duration",
              render: (row) => `${row.durationMonths} months`,
            },
            {
              key: "edit",
              header: "",
              render: (row) => (
                <Link
                  className="text-primary hover:underline"
                  href={`/dashboard/university/courses/${row.id}`}
                >
                  Open
                </Link>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}

