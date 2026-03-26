"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";

interface ApplicationRow {
  id: string;
  status: string;
  applyType: string;
  createdAt: string;
  course: {
    title: string;
    degreeType: string;
    university: { id: string; name: string };
  };
}

export default function MyApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiFetch<ApplicationRow[]>("/api/applications");
        setApplications(data);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "Failed to load applications",
        );
      } finally {
        setLoading(false);
      }
    }
    if (user) load();
    else setLoading(false);
  }, [user]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-8">
        <Skeleton className="mb-2 h-9 w-56" />
        <Skeleton className="mb-8 h-5 w-80" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <PageHeader
        title="My Applications"
        subtitle="Track every submission and next step in one place."
        badge={
          applications.length > 0 ? (
            <Badge variant="secondary">{applications.length} total</Badge>
          ) : undefined
        }
      />

      {error ? (
        <div className="rounded-2xl border border-error/30 bg-error/5 p-6 text-center text-sm text-error">
          {error}
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No applications yet"
          description="Once you apply to a course, your applications will appear here."
          action={
            <Button asChild>
              <Link href="/universities">Browse Universities</Link>
            </Button>
          }
        />
      ) : (
        <DataTable
          data={applications as unknown as Record<string, unknown>[]}
          columns={[
            {
              key: "university",
              header: "University",
              render: (row) => {
                const app = row as unknown as ApplicationRow;
                return (
                  <span className="font-medium">
                    {app.course?.university?.name ?? "—"}
                  </span>
                );
              },
            },
            {
              key: "course",
              header: "Course",
              render: (row) => {
                const app = row as unknown as ApplicationRow;
                return (
                  <div className="flex items-center gap-2">
                    <span>{app.course?.title ?? "—"}</span>
                    {app.course?.degreeType ? (
                      <Badge variant="outline" className="text-[10px]">
                        {app.course.degreeType}
                      </Badge>
                    ) : null}
                  </div>
                );
              },
            },
            {
              key: "createdAt",
              header: "Date Applied",
              render: (row) => {
                const app = row as unknown as ApplicationRow;
                return (
                  <span className="text-muted-foreground">
                    {new Date(app.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                );
              },
            },
            {
              key: "applyType",
              header: "Type",
              render: (row) => {
                const app = row as unknown as ApplicationRow;
                return (
                  <Badge
                    variant={app.applyType === "Quick" ? "default" : "outline"}
                    className="text-[10px]"
                  >
                    {app.applyType}
                  </Badge>
                );
              },
            },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={String(row.status)} />,
            },
            {
              key: "actions",
              header: "",
              render: (row) => (
                <Link
                  className="text-sm font-medium text-primary hover:underline"
                  href={`/profile/applications/${row.id}`}
                >
                  View →
                </Link>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
