"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Award } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { apiFetch } from "@/lib/api";

interface Scholarship {
  id: string;
  title: string;
  amount: number | null;
  eligibility: string | null;
}

export default function UniversityCourseScholarshipsPage() {
  const { id } = useParams<{ id: string }>();
  const [scholarships, setScholarships] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<Scholarship[]>(`/api/courses/${id}/scholarships`)
      .then(setScholarships)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Scholarships"
        subtitle="Manage scholarship listings for this course."
      />
      {!loading && scholarships.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No scholarships"
          description="No scholarships have been added to this course."
        />
      ) : (
        <DataTable
          loading={loading}
          data={scholarships as unknown as Record<string, unknown>[]}
          columns={[
            { key: "title", header: "Name" },
            {
              key: "amount",
              header: "Amount",
              render: (row) =>
                row.amount != null ? (
                  <Badge variant="secondary">
                    €{(row.amount as number).toLocaleString()}
                  </Badge>
                ) : (
                  "—"
                ),
            },
            {
              key: "eligibility",
              header: "Eligibility",
              render: (row) => (row.eligibility as string) ?? "—",
            },
            {
              key: "edit",
              header: "",
              render: (row) => (
                <Link
                  className="text-primary hover:underline"
                  href={`/dashboard/university/courses/${id}/scholarships/${row.id}`}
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

