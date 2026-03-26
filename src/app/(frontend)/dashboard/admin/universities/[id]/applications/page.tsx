"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { FileText } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";

interface Course {
  id: string;
  title: string;
}

interface AppRow {
  id: string;
  courseId: string;
  courseName: string;
  applicantFullName: string | null;
  applicantEmail: string | null;
  status: string;
  createdAt: string;
}

export default function AdminUniversityApplicationsPage() {
  const { id } = useParams<{ id: string }>();
  const [rows, setRows] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    (async () => {
      try {
        const courses = await apiFetch<Course[]>(
          `/api/universities/${id}/courses`,
        );
        const courseMap = new Map(courses.map((c) => [c.id, c.title]));
        const allApps = await apiFetch<
          {
            id: string;
            courseId: string;
            applicantFullName: string | null;
            applicantEmail: string | null;
            status: string;
            createdAt: string;
          }[]
        >("/api/applications");

        setRows(
          allApps
            .filter((a) => courseMap.has(a.courseId))
            .map((a) => ({
              ...a,
              courseName: courseMap.get(a.courseId) ?? "—",
            })),
        );
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-72" />
        <Skeleton className="h-96 rounded-2xl" />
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
        title="University Applications"
        subtitle="Review submissions and status mix."
        actions={
          <Badge variant="outline" className="text-sm">
            {rows.length} applications
          </Badge>
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications"
          description="No applications have been submitted for this university's courses."
        />
      ) : (
        <DataTable
          data={rows}
          columns={[
            { key: "applicantFullName", header: "Applicant" },
            { key: "courseName", header: "Course" },
            {
              key: "createdAt",
              header: "Date",
              render: (row) =>
                new Date(row.createdAt).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }),
            },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={row.status} />,
            },
            {
              key: "actions",
              header: "",
              render: (row) => (
                <Link
                  className="text-sm font-medium text-primary hover:underline"
                  href={`/dashboard/admin/universities/${id}/applications/${row.id}`}
                >
                  Open
                </Link>
              ),
            },
          ]}
        />
      )}
    </motion.div>
  );
}

