import { BookmarkPlus } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { UniversityCard } from "@/components/cards/university-card";
import { mockUniversities } from "@/lib/mock-frontend";

export default function FavoritesPage() {
  const favorites = mockUniversities.slice(0, 2);
  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <PageHeader title="Saved Universities" subtitle="Your current shortlist and saved options." />
      {favorites.length === 0 ? (
        <EmptyState
          icon={BookmarkPlus}
          title="You haven't saved any universities yet"
          description="Start exploring and save institutions to compare later."
          action={<Button>Explore Universities</Button>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {favorites.map((university) => (
            <UniversityCard key={university.id} university={university} />
          ))}
        </div>
      )}
    </div>
  );
}
