"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { Award } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";

interface Scholarship {
  id: string;
  title: string;
  description: string | null;
  eligibility: string | null;
  amount: string | null;
  createdAt: string;
}

export default function AdminCourseScholarshipsPage() {
  const { id, courseId } = useParams<{ id: string; courseId: string }>();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId) return;
    apiFetch<Scholarship[]>(`/api/courses/${courseId}/scholarships`)
      .then(setScholarships)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [courseId]);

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
        title="Manage Scholarships"
        subtitle="Update amounts, eligibility, and deadlines."
        actions={
          <Badge variant="outline" className="text-sm">
            {scholarships.length} scholarships
          </Badge>
        }
      />

      {scholarships.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No scholarships"
          description="No scholarships have been added for this course yet."
        />
      ) : (
        <DataTable
          data={scholarships}
          columns={[
            { key: "title", header: "Scholarship" },
            {
              key: "amount",
              header: "Amount",
              render: (row) =>
                row.amount
                  ? `$${Number(row.amount).toLocaleString()}`
                  : "—",
            },
            {
              key: "eligibility",
              header: "Eligibility",
              render: (row) => row.eligibility ?? "—",
            },
            {
              key: "actions",
              header: "",
              render: (row) => (
                <Link
                  className="text-sm font-medium text-primary hover:underline"
                  href={`/dashboard/admin/universities/${id}/courses/${courseId}/scholarships/${row.id}`}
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

