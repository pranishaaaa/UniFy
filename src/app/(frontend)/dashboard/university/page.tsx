import Link from "next/link";
import { ClipboardList, FileText, GraduationCap, Star } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { mockApplications } from "@/lib/mock-frontend";

export default function UniversityDashboardHomePage() {
	return (
		<div className="space-y-8">
			<PageHeader title="Welcome back, Northbridge University" subtitle="Track admissions, courses, and reputation signals." />
			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<StatCard label="Total Applications" value="1,204" icon={ClipboardList} trend={{ value: 6 }} />
				<StatCard label="Pending" value="143" icon={FileText} trend={{ value: -4 }} />
				<StatCard label="Active Courses" value="37" icon={GraduationCap} trend={{ value: 2 }} />
				<StatCard label="Average Review" value="4.6" icon={Star} trend={{ value: 3 }} />
			</div>
			<div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
				<div className="mb-4 flex items-center justify-between">
					<h2 className="text-lg font-semibold">Recent Applications</h2>
					<Link href="/dashboard/university/applications" className="text-sm text-primary hover:underline">View all</Link>
				</div>
				<div className="space-y-3">
					{mockApplications.slice(0, 5).map((app) => (
						<article key={app.id} className="rounded-xl bg-muted p-3">
							<p className="font-medium">{app.course}</p>
							<p className="text-xs text-muted-foreground">{app.dateApplied} • {app.status}</p>
						</article>
					))}
				</div>
			</div>
		</div>
	);
}

