import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";

const modules = [
	{ id: "m1", name: "Foundations", credits: 15, semester: 1 },
	{ id: "m2", name: "Applied Practice", credits: 20, semester: 2 },
	{ id: "m3", name: "Capstone Project", credits: 25, semester: 3 },
];

export default async function CourseModulesPage({
	params,
}: {
	params: Promise<{ id: string; courseId: string }>;
}) {
	const { id, courseId } = await params;

	return (
		<div className="mx-auto max-w-7xl px-6 py-8">
			<PageHeader title="Course Modules" subtitle="View semester sequence and module outcomes." />
			<div className="space-y-3">
				{modules.map((module) => (
					<article key={module.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
						<div className="flex items-center justify-between">
							<div>
								<h3 className="font-semibold">{module.name}</h3>
								<p className="text-sm text-muted-foreground">
									Semester {module.semester} • {module.credits} credits
								</p>
							</div>
							<Link
								className="text-sm font-medium text-primary hover:underline"
								href={`/universities/${id}/courses/${courseId}/modules/${module.id}`}
							>
								View Module
							</Link>
						</div>
					</article>
				))}
			</div>
		</div>
	);
}

