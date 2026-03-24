"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";

const modules = [
	{ id: "m1", name: "Foundations", credits: 15, semester: 1 },
	{ id: "m2", name: "Methods", credits: 20, semester: 2 },
];

export default function AdminCourseModulesPage() {
	const { id, courseId } = useParams<{ id: string; courseId: string }>();
	return (
		<div className="space-y-6">
			<PageHeader title="Manage Modules" subtitle="Create and refine module-level content." />
			<DataTable
				data={modules}
				columns={[
					{ key: "name", header: "Module" },
					{ key: "credits", header: "Credits" },
					{ key: "semester", header: "Semester" },
					{ key: "edit", header: "Edit", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/admin/universities/${id}/courses/${courseId}/modules/${row.id}`}>Edit</Link> },
				]}
			/>
		</div>
	);
}

