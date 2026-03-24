"use client";

import Link from "next/link";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { mockApplications } from "@/lib/mock-frontend";

export default function UniversityApplicationsPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="Applications" subtitle="Review applicant submissions and update decisions." />
			<DataTable
				data={mockApplications}
				columns={[
					{ key: "course", header: "Course" },
					{ key: "dateApplied", header: "Date" },
					{ key: "status", header: "Status", render: (row) => <StatusBadge status={String(row.status)} /> },
					{ key: "view", header: "View", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/university/applications/${row.id}`}>Open</Link> },
				]}
			/>
		</div>
	);
}

