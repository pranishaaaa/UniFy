import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";

export default async function AdminModuleEditPage({ params }: { params: Promise<{ moduleId: string }> }) {
	const { moduleId } = await params;
	return (
		<div className="space-y-6">
			<PageHeader title="Edit Module" subtitle={`Module ID: ${moduleId}`} />
			<div className="grid gap-3 sm:grid-cols-2">
				<Input defaultValue="Module title" />
				<Input defaultValue="Semester" />
				<Input defaultValue="Credits" />
				<Input defaultValue="Assessment" />
			</div>
			<Button>Save Module</Button>
		</div>
	);
}

