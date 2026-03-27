"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  Building2,
  FileCheck2,
  UserRound,
  Users,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { staggerContainer } from "@/lib/motion";

interface ApplicationRow {
  id: string;
  status: string;
  applyType: string;
  createdAt: string;
  course?: {
    title?: string;
    university?: { name?: string };
  };
  [key: string]: unknown;
}

interface UniversityRow {
  id: string;
  name: string;
  [key: string]: unknown;
}

interface UserRow {
  id: string;
  [key: string]: unknown;
}

export default function AdminOverviewPage() {
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [stats, setStats] = useState({
    universities: 0,
    users: 0,
    applications: 0,
    pending: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        let failures = 0;
        const [unis, users, apps] = await Promise.all([
          apiFetch<UniversityRow[]>("/api/universities").catch(() => { failures++; return []; }),
          apiFetch<UserRow[]>("/api/users").catch(() => { failures++; return []; }),
          apiFetch<ApplicationRow[]>("/api/applications").catch(() => { failures++; return []; }),
        ]);
        const pending = apps.filter(
          (a) => a.status?.toLowerCase() === "pending",
        ).length;
        setStats({
          universities: unis.length,
          users: users.length,
          applications: apps.length,
          pending,
        });
        setApplications(apps.slice(0, 20));
        if (failures > 0) setError("Some data couldn\u2019t be loaded. Results may be incomplete.");
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-80" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin Overview"
        subtitle="Monitor platform growth and operational activity."
        badge={
          stats.pending > 0 ? (
            <Badge variant="secondary">
              <AlertCircle className="mr-1 size-3" />
              {stats.pending} pending
            </Badge>
          ) : undefined
        }
      />

      {error && (
        <div className="rounded-lg border border-amber-200/60 bg-amber-50/50 px-3 py-2 text-sm text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400">
          {error}
        </div>
      )}

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Total Universities"
          value={stats.universities}
          icon={Building2}
        />
        <StatCard label="Total Users" value={stats.users} icon={Users} />
        <StatCard
          label="Applications"
          value={stats.applications}
          icon={FileCheck2}
        />
        <StatCard
          label="Pending Reviews"
          value={stats.pending}
          icon={UserRound}
        />
      </motion.div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Recent Applications</h2>
        <DataTable
          data={applications as unknown as Record<string, unknown>[]}
          pageSize={5}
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
                return <span>{app.course?.title ?? "—"}</span>;
              },
            },
            {
              key: "createdAt",
              header: "Date",
              render: (row) => {
                const app = row as unknown as ApplicationRow;
                return (
                  <span className="text-muted-foreground">
                    {new Date(app.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                );
              },
            },
            {
              key: "status",
              header: "Status",
              render: (row) => <StatusBadge status={String(row.status)} />,
            },
          ]}
        />
      </section>
    </div>
  );
}
