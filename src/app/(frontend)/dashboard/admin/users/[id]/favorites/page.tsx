import { PageHeader } from "@/components/shared/page-header";
import { UniversityCard } from "@/components/cards/university-card";
import { mockUniversities } from "@/lib/mock-frontend";

export default function AdminUserFavoritesPage() {
	return (
		<div className="space-y-6">
			<PageHeader title="User Favorites" subtitle="Universities this user has saved." />
			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{mockUniversities.map((u) => (
					<UniversityCard key={u.id} university={u} />
				))}
			</div>
		</div>
	);
}

