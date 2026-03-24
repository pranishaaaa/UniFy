import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { mockUniversities } from "@/lib/mock-frontend";

export default async function UniversityDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;
	const university = mockUniversities.find((u) => u.id === id);
	if (!university) return notFound();

	return (
		<div className="mx-auto max-w-7xl px-6 py-8">
			<PageHeader
				title={university.name}
				subtitle={`${university.location} • QS #${university.qsRank}`}
				actions={
					<Button asChild>
						<Link href={`/universities/${id}/courses`}>View Courses</Link>
					</Button>
				}
			/>

			<div className="grid gap-6 lg:grid-cols-3">
				<article className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
					<h2 className="text-xl font-semibold">Overview</h2>
					<p className="mt-3 leading-relaxed text-muted-foreground">
						{university.description}
					</p>
					<div className="mt-6 grid gap-3 sm:grid-cols-3">
						<div className="rounded-xl bg-muted p-3">
							<p className="text-xs text-muted-foreground">Acceptance Rate</p>
							<p className="text-lg font-semibold">{university.acceptanceRate}</p>
						</div>
						<div className="rounded-xl bg-muted p-3">
							<p className="text-xs text-muted-foreground">Students</p>
							<p className="text-lg font-semibold">{university.studentPopulation}</p>
						</div>
						<div className="rounded-xl bg-muted p-3">
							<p className="text-xs text-muted-foreground">International</p>
							<p className="text-lg font-semibold">{university.internationalRatio}</p>
						</div>
					</div>
				</article>

				<aside className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
					<h3 className="font-semibold">Explore</h3>
					<Button asChild variant="outline" className="w-full">
						<Link href={`/universities/${id}/courses`}>Courses</Link>
					</Button>
					<Button asChild variant="outline" className="w-full">
						<Link href={`/universities/${id}/reviews`}>Reviews</Link>
					</Button>
				</aside>
			</div>
		</div>
	);
}

