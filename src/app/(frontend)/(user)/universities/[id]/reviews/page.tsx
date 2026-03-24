import { Star } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { mockReviews } from "@/lib/mock-frontend";

export default function UniversityReviewsPage() {
	return (
		<div className="mx-auto max-w-6xl px-6 py-8">
			<PageHeader title="University Reviews" subtitle="Rating summaries and student experiences." />
			<div className="space-y-4">
				{mockReviews.map((review) => (
					<article key={review.id} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
						<div className="flex items-center justify-between">
							<p className="font-semibold">{review.student}</p>
							<p className="text-xs text-muted-foreground">{review.date}</p>
						</div>
						<div className="mt-2 flex text-amber-500">
							{Array.from({ length: review.rating }).map((_, i) => (
								<Star key={i} className="size-4 fill-current" />
							))}
						</div>
						<p className="mt-3 text-sm text-muted-foreground">{review.text}</p>
					</article>
				))}
			</div>
		</div>
	);
}

