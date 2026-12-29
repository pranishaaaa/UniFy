import type { Metadata } from "next";
import { DestinationExplorer } from "@/components/marketing/destination-explorer";
import { Container, PageIntro } from "@/components/marketing/layout";
import { countryNotes } from "@/content/country-notes";
import { CatalogRepository } from "@/repositories/catalog.repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Destinations",
  description:
    "Countries you can study in, with their universities and programs.",
};

export default async function DestinationsPage() {
  const { countries } = await CatalogRepository.getSummary();

  return (
    <Container className="pb-20 lg:pb-28">
      <PageIntro title="Where do you want to study?">
        <p>
          Open a country to see its universities and what they teach. Some also
          have notes on visas, money and exams.
        </p>
      </PageIntro>
      <DestinationExplorer
        countries={countries}
        withNotes={Object.keys(countryNotes)}
      />
    </Container>
  );
}
