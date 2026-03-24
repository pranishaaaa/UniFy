"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { mockScholarships } from "@/lib/mock-frontend";

export default function UniversityCourseScholarshipsPage() {
	const { id } = useParams<{ id: string }>();
	return (
		<div className="space-y-6">
			<PageHeader title="Scholarships" subtitle="Manage scholarship listings for this course." />
			<DataTable
				data={mockScholarships}
				columns={[
					{ key: "name", header: "Name" },
					{ key: "amount", header: "Amount" },
					{ key: "type", header: "Type" },
					{ key: "edit", header: "Edit", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/university/courses/${id}/scholarships/${row.id}`}>Edit</Link> },
				]}
			/>
		</div>
	);
}

