import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { mockUniversities } from "@/lib/mock-frontend";

export default async function AdminUniversityDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const university = mockUniversities.find((u) => u.id === id);
	if (!university) return notFound();

	return (
		<div className="space-y-6">
			<PageHeader title={university.name} subtitle="General profile and linked resources." />
			<div className="flex flex-wrap gap-2">
				<Button asChild variant="outline"><Link href={`/dashboard/admin/universities/${id}/courses`}>Courses</Link></Button>
				<Button asChild variant="outline"><Link href={`/dashboard/admin/universities/${id}/applications`}>Applications</Link></Button>
				<Button asChild variant="outline"><Link href={`/dashboard/admin/universities/${id}/reviews`}>Reviews</Link></Button>
			</div>
		</div>
	);
}

