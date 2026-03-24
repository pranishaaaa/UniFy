import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { mockScholarships } from "@/lib/mock-frontend";

export default async function ScholarshipDetailPage({
	params,
}: {
	params: Promise<{ scholarshipId: string }>;
}) {
	const { scholarshipId } = await params;
	const scholarship = mockScholarships.find((item) => item.id === scholarshipId);
	if (!scholarship) return notFound();

	return (
		<div className="mx-auto max-w-5xl px-6 py-8">
			<PageHeader title={scholarship.name} subtitle={`${scholarship.amount} • ${scholarship.type}`} />
			<article className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-sm">
				<p className="text-muted-foreground">{scholarship.description}</p>
				<p className="text-sm text-muted-foreground">Eligibility: {scholarship.eligibility}</p>
				<p className="text-sm text-muted-foreground">Deadline: {scholarship.deadline}</p>
				<Button>Apply for Scholarship</Button>
			</article>
		</div>
	);
}

