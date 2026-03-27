"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { apiFetch } from "@/lib/api";

interface Module {
  id: string;
  title: string;
  code: string;
  credits: number;
  semester: number;
}

export default function UniversityCourseModulesPage() {
  const { id } = useParams<{ id: string }>();
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Module[]>(`/api/courses/${id}/modules`)
      .then(setModules)
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Failed to load modules"),
      )
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Modules"
        subtitle="Manage module list and sequencing."
      />
      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {!loading && modules.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No modules"
          description="No modules have been added to this course."
        />
      ) : (
        <DataTable
          loading={loading}
          data={modules as unknown as Record<string, unknown>[]}
          columns={[
            { key: "title", header: "Name" },
            {
              key: "code",
              header: "Code",
              render: (row) => (
                <Badge variant="outline">{row.code as string}</Badge>
              ),
            },
            {
              key: "semester",
              header: "Semester",
              render: (row) => `Semester ${row.semester}`,
            },
            {
              key: "credits",
              header: "Credits",
            },
            {
              key: "edit",
              header: "",
              render: (row) => (
                <Link
                  className="text-primary hover:underline"
                  href={`/dashboard/university/courses/${id}/modules/${row.id}`}
                >
                  Edit
                </Link>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}

