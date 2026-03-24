"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DataTable } from "@/components/shared/data-table";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { mockCourses } from "@/lib/mock-frontend";

export default function AdminUniversityCoursesPage() {
	const { id } = useParams<{ id: string }>();
	return (
		<div className="space-y-6">
			<PageHeader title="University Courses" subtitle="Manage linked courses." actions={<Button>Add Course</Button>} />
			<DataTable
				data={mockCourses.filter((c) => c.universityId === id)}
				columns={[
					{ key: "title", header: "Course" },
					{ key: "degreeType", header: "Degree" },
					{ key: "durationMonths", header: "Duration" },
					{ key: "edit", header: "Edit", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/admin/universities/${id}/courses/${row.id}`}>Edit</Link> },
				]}
			/>
		</div>
	);
}

