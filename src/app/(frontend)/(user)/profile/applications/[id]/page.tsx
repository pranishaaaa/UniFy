import { notFound } from "next/navigation";
import { ApplicationStatusTimeline } from "@/components/cards/application-status-timeline";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { mockApplications } from "@/lib/mock-frontend";

export default async function ApplicationDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const application = mockApplications.find((item) => item.id === id);
	if (!application) return notFound();

	return (
		<div className="mx-auto max-w-5xl px-6 py-8">
			<PageHeader title={`${application.university} • ${application.course}`} subtitle={`Applied on ${application.dateApplied}`} />
			<div className="grid gap-6 md:grid-cols-2">
				<section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
					<h2 className="text-lg font-semibold">Current Status</h2>
					<div className="mt-3">
						<StatusBadge status={application.status} />
					</div>
					<p className="mt-4 text-sm text-muted-foreground">University feedback and document notes will appear here.</p>
				</section>
				<section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
					<h2 className="mb-3 text-lg font-semibold">Application Timeline</h2>
					<ApplicationStatusTimeline status={application.status} />
				</section>
			</div>
		</div>
	);
}

