import { PageHeader } from "@/components/shared/page-header";

export default async function ModuleDetailPage({
	params,
}: {
	params: Promise<{ moduleId: string }>;
}) {
	const { moduleId } = await params;
	return (
		<div className="mx-auto max-w-5xl px-6 py-8">
			<PageHeader
				title={`Module ${moduleId.toUpperCase()}`}
				subtitle="Learning outcomes, assessment methods, and reading list."
			/>
			<article className="rounded-2xl border border-border bg-card p-6 shadow-sm">
				<ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
					<li>Evaluate modern approaches in this domain.</li>
					<li>Build evidence-based project recommendations.</li>
					<li>Communicate outcomes to technical and non-technical audiences.</li>
				</ul>
			</article>
		</div>
	);
}

