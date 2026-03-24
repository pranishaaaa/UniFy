import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	return (
		<div className="space-y-6">
			<PageHeader title="User Detail" subtitle={`Account ID: ${id}`} />
			<div className="flex gap-2">
				<Button size="sm" variant="outline">Change Role</Button>
				<Button size="sm" variant="outline">Suspend</Button>
				<Button size="sm" variant="destructive">Delete</Button>
			</div>
			<Button asChild variant="outline"><Link href={`/dashboard/admin/users/${id}/favorites`}>View Favorites</Link></Button>
		</div>
	);
}

