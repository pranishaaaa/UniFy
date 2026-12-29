"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { useAuth } from "@/providers/auth-provider";
import { apiFetch } from "@/lib/api";

interface Application {
  id: string;
  applicantFullName: string | null;
  status: string;
  createdAt: string;
  course?: {
    title: string;
    degreeType: string;
  };
}

export default function UniversityApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    apiFetch<Application[]>("/api/applications")
      .then(setApplications)
      .catch((e: unknown) =>
        setError(
          e instanceof Error ? e.message : "Failed to load applications",
        ),
      )
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        subtitle="Review applicant submissions and update decisions."
      />
      {error && (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {!loading && applications.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications"
          description="No one has applied to your courses yet."
        />
      ) : (
        <DataTable
          loading={loading}
          data={applications as unknown as Record<string, unknown>[]}
          columns={[
            {
              key: "applicantFullName",
              header: "Applicant",
              render: (row) =>
                (row.applicantFullName as string) ?? "Guest Applicant",
            },
            {
              key: "course",
              header: "Course",
              render: (row) =>
                (row.course as Application["course"])?.title ?? "—",
            },
            {
              key: "createdAt",
              header: "Date",
              render: (row) =>
                new Date(row.createdAt as string).toLocaleDateString(),
            },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={String(row.status)} />,
            },
            {
              key: "view",
              header: "",
              render: (row) => (
                <Link
                  className="text-primary hover:underline"
                  href={`/dashboard/university/applications/${row.id}`}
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

