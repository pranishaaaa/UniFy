"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { mockScholarships } from "@/lib/mock-frontend";

export default function AdminCourseScholarshipsPage() {
	const { id, courseId } = useParams<{ id: string; courseId: string }>();
	return (
		<div className="space-y-6">
			<PageHeader title="Manage Scholarships" subtitle="Update amounts, eligibility, and deadlines." />
			<DataTable
				data={mockScholarships}
				columns={[
					{ key: "name", header: "Scholarship" },
					{ key: "amount", header: "Amount" },
					{ key: "type", header: "Type" },
					{ key: "deadline", header: "Deadline" },
					{ key: "edit", header: "Edit", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/admin/universities/${id}/courses/${courseId}/scholarships/${row.id}`}>Edit</Link> },
				]}
			/>
		</div>
	);
}

