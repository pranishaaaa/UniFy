import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/page-header";
import { mockCourses } from "@/lib/mock-frontend";

export default async function UniversityCourseDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const course = mockCourses.find((item) => item.id === id);
	if (!course) return notFound();
	return (
		<div className="space-y-6">
			<PageHeader title="Course Detail" subtitle={course.title} />
			<div className="grid gap-3 sm:grid-cols-2">
				<Input defaultValue={course.title} />
				<Input defaultValue={course.degreeType} />
				<Input defaultValue={String(course.durationMonths)} />
				<Input defaultValue={String(course.tuitionMin)} />
			</div>
			<div className="flex gap-2">
				<Button asChild variant="outline"><Link href={`/dashboard/university/courses/${id}/modules`}>Modules</Link></Button>
				<Button asChild variant="outline"><Link href={`/dashboard/university/courses/${id}/scholarships`}>Scholarships</Link></Button>
			</div>
		</div>
	);
}

