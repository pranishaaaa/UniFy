import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CountryGlobe } from "@/components/marketing/destination-explorer";
import { Container, SectionTitle } from "@/components/marketing/layout";
import { Monogram } from "@/components/shared/monogram";
import { Button } from "@/components/ui/button";
import { countryNotes, NOTES_CHECKED_ON } from "@/content/country-notes";
import { CatalogRepository } from "@/repositories/catalog.repository";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function findCountry({ params }: Props) {
  const { slug } = await params;
  const { countries } = await CatalogRepository.getSummary();
  return countries.find((country) => country.slug === slug);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const country = await findCountry(props);
  return { title: country ? `Study in ${country.name}` : "Not found" };
}

export default async function DestinationPage(props: Props) {
  const country = await findCountry(props);
  if (!country) notFound();

  const { fields, degrees, universities } = await CatalogRepository.getCountry(
    country.name,
  );
  const notes = countryNotes[country.name];
  const programs = degrees.reduce((total, degree) => total + degree.count, 0);
  const inCountry = `country=${encodeURIComponent(country.name)}`;
  const allUniversities = `/universities?country=${encodeURIComponent(country.name.toLowerCase())}`;

  return (
    <>
      <Container className="grid items-center gap-x-12 gap-y-6 py-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <Link
            href="/destinations"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            All destinations
          </Link>
          <h1 className="mt-4 text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            Study in {country.name}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {country.count.toLocaleString("en-US")}{" "}
            {country.count === 1 ? "university" : "universities"} and{" "}
            {programs.toLocaleString("en-US")} programs to choose from.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href={`/programs?${inCountry}`}>See programs</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={allUniversities}>See universities</Link>
            </Button>
          </div>
        </div>
        <CountryGlobe country={country} />
      </Container>

      {notes ? (
        <section className="bg-primary-800 text-white">
          <Container className="grid gap-x-16 gap-y-8 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-20">
            <div>
              <SectionTitle>Before you apply</SectionTitle>
              <p className="mt-4 text-primary-100">
                From{" "}
                <a
                  href={notes.source.href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-white underline underline-offset-4"
                >
                  {notes.source.label}
                </a>
                , checked {NOTES_CHECKED_ON}. Rules change, so confirm there.
              </p>
              <Link
                href={`/blog/${notes.post}`}
                className="mt-4 inline-block font-medium text-primary-200 underline underline-offset-4"
              >
                Read the full guide
              </Link>
            </div>
            <dl>
              {notes.facts.map(({ label, value }) => (
                <div
                  key={label}
                  className="grid gap-1 border-t border-white/20 py-4 sm:grid-cols-2 sm:gap-6"
                >
                  <dt className="text-primary-100">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </Container>
        </section>
      ) : null}

      <Container className="grid gap-x-16 gap-y-16 py-16 lg:grid-cols-2 lg:py-24">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">
            Fields you can study
          </h2>
          <ul className="mt-6 border-t">
            {fields.slice(0, 6).map(({ name, count }) => (
              <li key={name} className="border-b">
                <Link
                  href={`/programs?field=${encodeURIComponent(name)}&${inCountry}`}
                  className="flex min-h-[4.5rem] items-center justify-between gap-4 py-3 outline-none transition-colors hover:text-primary focus-visible:bg-muted"
                >
                  <span className="font-semibold">{name}</span>
                  <span className="text-sm text-muted-foreground">
                    {count.toLocaleString("en-US")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl font-semibold tracking-tight">
            Universities with the most programs
          </h2>
          <ul className="mt-6 border-t">
            {universities.map((university) => (
              <li key={university.id} className="border-b">
                <Link
                  href={`/universities/${university.id}`}
                  className="flex min-h-[4.5rem] items-center gap-4 py-3 outline-none transition-colors hover:text-primary focus-visible:bg-muted"
                >
                  <Monogram name={university.name} />
                  <span className="min-w-0 flex-1 font-semibold leading-snug">
                    {university.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {university.programs}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </>
  );
}
