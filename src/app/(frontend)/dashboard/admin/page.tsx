"use client";

import { Building2, FileCheck2, UserRound, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { mockApplications } from "@/lib/mock-frontend";

export default function AdminOverviewPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Admin Overview" subtitle="Monitor platform growth and operational activity." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Universities" value="2,401" icon={Building2} trend={{ value: 8 }} />
        <StatCard label="Total Users" value="50,982" icon={Users} trend={{ value: 12 }} />
        <StatCard label="Applications" value="18,430" icon={FileCheck2} trend={{ value: 4 }} />
        <StatCard label="Pending Reviews" value="124" icon={UserRound} trend={{ value: -6 }} />
      </div>
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold">Recent Applications</h2>
        <DataTable
          data={mockApplications}
          pageSize={5}
          columns={[
            { key: "university", header: "University" },
            { key: "course", header: "Course" },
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
