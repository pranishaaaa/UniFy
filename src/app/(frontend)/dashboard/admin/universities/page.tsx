"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { mockUniversities } from "@/lib/mock-frontend";

export default function AdminUniversitiesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Manage Universities" subtitle="Inspect, edit, and moderate institutions." actions={<Button>Add University</Button>} />
      <DataTable
        data={mockUniversities.map((u) => ({ ...u, status: "active" }))}
        columns={[
          { key: "name", header: "Name" },
          { key: "location", header: "Country" },
          { key: "coursesCount", header: "Courses" },
          { key: "status", header: "Status", render: (row) => <StatusBadge status={String(row.status)} /> },
          { key: "actions", header: "Actions", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/admin/universities/${row.id}`}>View</Link> },
        ]}
      />
    </div>
  );
}
