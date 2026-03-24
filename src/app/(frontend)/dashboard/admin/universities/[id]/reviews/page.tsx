import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { mockReviews } from "@/lib/mock-frontend";

export default function AdminUniversityReviewsPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="Review Moderation" subtitle="Publish, hide, or remove reviews." />
			<div className="space-y-3">
				{mockReviews.map((review) => (
					<article key={review.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
						<p className="font-semibold">{review.student}</p>
						<p className="mt-2 text-sm text-muted-foreground">{review.text}</p>
						<div className="mt-4 flex gap-2">
							<Button size="sm" variant="outline">Publish</Button>
							<Button size="sm" variant="outline">Hide</Button>
							<Button size="sm" variant="destructive">Delete</Button>
						</div>
					</article>
				))}
			</div>
		</div>
	);
}

