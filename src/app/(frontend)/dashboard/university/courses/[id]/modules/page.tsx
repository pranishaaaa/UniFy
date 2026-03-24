"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";

const modules = [
	{ id: "m1", name: "Foundations", semester: 1, credits: 15 },
	{ id: "m2", name: "Systems", semester: 2, credits: 20 },
];

export default function UniversityCourseModulesPage() {
	const { id } = useParams<{ id: string }>();
	return (
		<div className="space-y-6">
			<PageHeader title="Modules" subtitle="Manage module list and sequencing." />
			<DataTable
				data={modules}
				columns={[
					{ key: "name", header: "Name" },
					{ key: "semester", header: "Semester" },
					{ key: "credits", header: "Credits" },
					{ key: "edit", header: "Edit", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/university/courses/${id}/modules/${row.id}`}>Edit</Link> },
				]}
			/>
		</div>
	);
}

