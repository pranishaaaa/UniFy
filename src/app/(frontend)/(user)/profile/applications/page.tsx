"use client";

import Link from "next/link";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { mockApplications } from "@/lib/mock-frontend";

export default function MyApplicationsPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <PageHeader title="My Applications" subtitle="Track every submission and next step in one place." />
      <DataTable
        data={mockApplications}
        columns={[
          { key: "university", header: "University" },
          { key: "course", header: "Course" },
          { key: "dateApplied", header: "Date Applied" },
          {
            key: "status",
            header: "Status",
            render: (row) => <StatusBadge status={String(row.status)} />,
          },
          {
            key: "actions",
            header: "Actions",
            render: (row) => (
              <Link className="text-primary hover:underline" href={`/profile/applications/${row.id}`}>
                View
              </Link>
            ),
          },
        ]}
      />
    </div>
  );
}
