"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "motion/react";
import { Layers } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { fadeInUp } from "@/lib/motion";

interface Module {
  id: string;
  title: string;
  code: string;
  credits: number;
  semester: number;
  description: string | null;
}

export default function AdminCourseModulesPage() {
  const { id, courseId } = useParams<{ id: string; courseId: string }>();
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!courseId) return;
    apiFetch<Module[]>(`/api/courses/${courseId}/modules`)
      .then(setModules)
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
        title="Manage Modules"
        subtitle="Create and refine module-level content."
        actions={
          <Badge variant="outline" className="text-sm">
            {modules.length} modules
          </Badge>
        }
      />

      {modules.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No modules"
          description="This course doesn't have any modules yet."
        />
      ) : (
        <DataTable
          data={modules}
          columns={[
            { key: "title", header: "Module" },
            { key: "code", header: "Code" },
            {
              key: "credits",
              header: "Credits",
              render: (row) => (
                <Badge variant="secondary">{row.credits}</Badge>
              ),
            },
            { key: "semester", header: "Semester" },
            {
              key: "actions",
              header: "",
              render: (row) => (
                <Link
                  className="text-sm font-medium text-primary hover:underline"
                  href={`/dashboard/admin/universities/${id}/courses/${courseId}/modules/${row.id}`}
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

