import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";

export default async function UniversityScholarshipEditPage({ params }: { params: Promise<{ scholarshipId: string }> }) {
	const { scholarshipId } = await params;
	return (
		<div className="space-y-6">
			<PageHeader title="Edit Scholarship" subtitle={`Scholarship ${scholarshipId}`} />
			<div className="grid gap-3 sm:grid-cols-2">
				<Input defaultValue="Scholarship name" />
				<Input defaultValue="Amount" />
				<Input defaultValue="Eligibility" />
				<Input defaultValue="Deadline" />
			</div>
			<Button>Save</Button>
		</div>
	);
}

