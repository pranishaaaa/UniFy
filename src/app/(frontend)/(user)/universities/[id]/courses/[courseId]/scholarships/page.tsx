import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { mockScholarships } from "@/lib/mock-frontend";

export default async function ScholarshipsPage({
	params,
}: {
	params: Promise<{ id: string; courseId: string }>;
}) {
	const { id, courseId } = await params;
	return (
		<div className="mx-auto max-w-7xl px-6 py-8">
			<PageHeader title="Scholarships" subtitle="Funding opportunities for this program." />
			<div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
				<table className="w-full text-sm">
					<thead className="bg-muted text-left">
						<tr>
							<th className="px-4 py-3">Name</th>
							<th className="px-4 py-3">Amount</th>
							<th className="px-4 py-3">Type</th>
							<th className="px-4 py-3">Deadline</th>
							<th className="px-4 py-3">Action</th>
						</tr>
					</thead>
					<tbody>
						{mockScholarships.map((scholarship) => (
							<tr key={scholarship.id} className="border-t hover:bg-muted/50">
								<td className="px-4 py-3">{scholarship.name}</td>
								<td className="px-4 py-3">{scholarship.amount}</td>
								<td className="px-4 py-3">{scholarship.type}</td>
								<td className="px-4 py-3">{scholarship.deadline}</td>
								<td className="px-4 py-3">
									<Link
										className="font-medium text-primary hover:underline"
										href={`/universities/${id}/courses/${courseId}/scholarships/${scholarship.id}`}
									>
										View
									</Link>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}

