import { PageHeader } from "@/components/shared/page-header";
import { UniversityCard } from "@/components/cards/university-card";
import { mockUniversities } from "@/lib/mock-frontend";
import type { ReadUniversityDto } from "@/lib/validators/university.validator";

export default function AdminUserFavoritesPage() {
  const normalizedUniversities: ReadUniversityDto[] = mockUniversities.map(
    (university) => ({
      id: university.id,
      userId: "mock-user-id",
      name: university.name,
      description: university.description,
      location: university.location,
      photos: university.photos,
      isApproved: true,
      createdAt: new Date(0).toISOString(),
      updatedAt: null,
      deletedAt: null,
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Favorites"
        subtitle="Universities this user has saved."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {normalizedUniversities.map((u) => (
          <UniversityCard key={u.id} university={u} />
        ))}
      </div>
    </div>
  );
}
