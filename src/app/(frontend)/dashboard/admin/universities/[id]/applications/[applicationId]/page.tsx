import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { mockApplications } from "@/lib/mock-frontend";

export default async function AdminApplicationReviewPage({ params }: { params: Promise<{ applicationId: string }> }) {
	const { applicationId } = await params;
	const application = mockApplications.find((item) => item.id === applicationId);
	if (!application) return notFound();
	return (
		<div className="space-y-6">
			<PageHeader title="Application Review" subtitle={`${application.university} • ${application.course}`} />
			<StatusBadge status={application.status} />
			<div className="flex gap-2">
				<Button className="bg-emerald-600 text-white hover:bg-emerald-700">Accept</Button>
				<Button variant="destructive">Reject</Button>
			</div>
		</div>
	);
}

