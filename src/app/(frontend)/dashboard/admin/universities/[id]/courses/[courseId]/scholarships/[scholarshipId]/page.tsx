import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";

export default async function AdminScholarshipEditPage({ params }: { params: Promise<{ scholarshipId: string }> }) {
	const { scholarshipId } = await params;
	return (
		<div className="space-y-6">
			<PageHeader title="Edit Scholarship" subtitle={`Scholarship ID: ${scholarshipId}`} />
			<div className="grid gap-3 sm:grid-cols-2">
				<Input defaultValue="Scholarship name" />
				<Input defaultValue="$5000" />
				<Input defaultValue="Merit" />
				<Input defaultValue="2026-07-01" />
			</div>
			<Button>Save Scholarship</Button>
		</div>
	);
}

