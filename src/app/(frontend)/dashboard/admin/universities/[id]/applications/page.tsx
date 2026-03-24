"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { mockApplications } from "@/lib/mock-frontend";

export default function AdminUniversityApplicationsPage() {
	const { id } = useParams<{ id: string }>();
	return (
		<div className="space-y-6">
			<PageHeader title="University Applications" subtitle="Review submissions and status mix." />
			<DataTable
				data={mockApplications}
				columns={[
					{ key: "university", header: "University" },
					{ key: "course", header: "Course" },
					{ key: "dateApplied", header: "Date" },
					{ key: "status", header: "Status", render: (row) => <StatusBadge status={String(row.status)} /> },
					{ key: "view", header: "View", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/admin/universities/${id}/applications/${row.id}`}>Open</Link> },
				]}
			/>
		</div>
	);
}

