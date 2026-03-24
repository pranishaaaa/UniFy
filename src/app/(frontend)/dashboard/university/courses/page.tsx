"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { mockCourses } from "@/lib/mock-frontend";

export default function UniversityCoursesPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="Courses" subtitle="Manage your course catalog and content." actions={<Button>Add New Course</Button>} />
			<DataTable
				data={mockCourses.filter((c) => c.universityId === "uni-1")}
				columns={[
					{ key: "title", header: "Name" },
					{ key: "degreeType", header: "Degree" },
					{ key: "durationMonths", header: "Duration" },
					{ key: "edit", header: "Edit", render: (row) => <Link className="text-primary hover:underline" href={`/dashboard/university/courses/${row.id}`}>Open</Link> },
				]}
			/>
		</div>
	);
}

