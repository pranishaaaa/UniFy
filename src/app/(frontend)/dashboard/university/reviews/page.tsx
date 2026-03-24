import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { mockReviews } from "@/lib/mock-frontend";

export default function UniversityReviewsPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="University Reviews" subtitle="Read feedback and flag issues for admin attention." />
			<div className="space-y-3">
				{mockReviews.map((review) => (
					<article key={review.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
						<p className="font-semibold">{review.student}</p>
						<p className="mt-2 text-sm text-muted-foreground">{review.text}</p>
						<Button variant="outline" size="sm" className="mt-3">
							<Flag className="mr-2 size-4" /> Flag for admin review
						</Button>
					</article>
				))}
			</div>
		</div>
	);
}

