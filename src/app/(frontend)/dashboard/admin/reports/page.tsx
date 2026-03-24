import { PageHeader } from "@/components/shared/page-header";

const reportCards = [
	["Applications by Month", "Trendline placeholder for monthly submissions."],
	["Applications by Status", "Pie chart placeholder for accepted/pending/rejected split."],
	["Top Universities", "Horizontal bar placeholder for top 10 institutions."],
	["User Registrations", "Line chart placeholder for registrations by month."],
];

export default function AdminReportsPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="Reports & Analytics" subtitle="Date range and export controls will be wired to backend later." />
			<div className="grid gap-4 md:grid-cols-2">
				{reportCards.map(([title, description]) => (
					<section key={title} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
						<h2 className="font-semibold">{title}</h2>
						<p className="mt-2 text-sm text-muted-foreground">{description}</p>
						<div className="mt-4 h-48 rounded-xl bg-muted" />
					</section>
				))}
			</div>
		</div>
	);
}

