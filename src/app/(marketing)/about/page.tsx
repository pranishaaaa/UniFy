import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ClosingBand,
  Container,
  ON_BRAND,
  PageIntro,
  SectionTitle,
} from "@/components/marketing/layout";
import { Button } from "@/components/ui/button";
import { CatalogRepository } from "@/repositories/catalog.repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "About",
  description:
    "UniFy puts university search, comparison and applications in one place.",
};

const principles = [
  {
    title: "Browsing needs no account",
    text: "Every university, program, module and review is open to read. You sign up when you want to save, message or track something.",
  },
  {
    title: "Universities make the decisions",
    text: "Your application goes to the university you chose, and its staff accept or reject it. UniFy doesn't score or filter applicants.",
  },
  {
    title: "Rules come with a source",
    text: "When we quote a visa amount or an exam date, we link the official page and say when we checked it.",
  },
  {
    title: "Missing means missing",
    text: "If a listing has no tuition or length, we say so. We don't fill the gap with an estimate.",
  },
];

const CC_BY_4 = {
  name: "CC BY 4.0",
  href: "https://creativecommons.org/licenses/by/4.0/",
};

/** Showing the publisher and the licence is a condition of CC BY. */
const dataSources = [
  {
    country: "United Kingdom",
    name: "Discover Uni dataset, HESA (part of Jisc)",
    href: "https://www.hesa.ac.uk/support/tools-and-downloads/unistats",
    licence: CC_BY_4,
  },
  {
    country: "Netherlands",
    name: "HO Opleidingsoverzicht, Dienst Uitvoering Onderwijs (DUO)",
    href: "https://onderwijsdata.duo.nl/datasets/ho_opleidingsoverzicht",
    licence: CC_BY_4,
  },
  {
    country: "United States",
    name: "College Scorecard, U.S. Department of Education",
    href: "https://collegescorecard.ed.gov/data/",
    licence: null,
  },
];

export default async function AboutPage() {
  const summary = await CatalogRepository.getSummary();

  return (
    <>
      <Container>
        <PageIntro title="Choosing a university shouldn't take thirty browser tabs">
          <p>
            UniFy brings the search, the comparison and the application into one
            place, so your time goes into the choice itself.
          </p>
        </PageIntro>
        <Image
          src="/photo-1541339907198-e08756dedf3f.avif"
          alt="Seven graduates in gowns throwing their caps in the air at dusk"
          width={1920}
          height={1280}
          priority
          sizes="(min-width: 1280px) 1232px, 100vw"
          className="aspect-[4/3] w-full rounded-2xl object-cover object-[50%_70%] sm:aspect-[21/9]"
        />
      </Container>

      <section>
        <Container className="grid gap-x-16 gap-y-6 py-16 lg:grid-cols-[1fr_1.5fr] lg:py-24">
          <SectionTitle>Why UniFy exists</SectionTitle>
          <div className="max-w-[65ch] space-y-5 text-lg leading-relaxed">
            <p>
              Every university describes itself on its own website, in its own
              words and its own currency. That works if you already know where
              you want to go. If you don&apos;t, you end up copying fees and
              course lengths into a spreadsheet to find out which options are
              even comparable.
            </p>
            <p>
              UniFy lists them in the same format. Each program shows its
              degree, field, length and yearly tuition where those are
              published, so two universities in two countries can sit in the
              same table. When you&apos;ve chosen,
              you apply from the same page you were reading.
            </p>
            {summary ? (
              <p>
                Today that covers {summary.universities.toLocaleString("en-US")}{" "}
                universities and {summary.programs.toLocaleString("en-US")}{" "}
                programs in{" "}
                <Link
                  href="/destinations"
                  className="font-medium text-primary underline underline-offset-4"
                >
                  {summary.countries.length} countries
                </Link>
                .
              </p>
            ) : null}
          </div>
        </Container>
      </section>

      <section className="border-t bg-secondary-50 dark:bg-card">
        <Container className="py-16 lg:py-24">
          <SectionTitle>What you can expect from us</SectionTitle>
          <dl className="mt-10 grid gap-x-16 md:grid-cols-2">
            {principles.map(({ title, text }) => (
              <div key={title} className="border-t py-6">
                <dt className="text-lg font-semibold tracking-tight">
                  {title}
                </dt>
                <dd className="mt-2 max-w-prose leading-relaxed text-muted-foreground">
                  {text}
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section id="data-sources" className="scroll-mt-20 border-t">
        <Container className="grid gap-x-16 gap-y-6 py-16 lg:grid-cols-[1fr_1.5fr] lg:py-24">
          <SectionTitle>Where the listings come from</SectionTitle>
          <div className="max-w-[65ch] space-y-5 leading-relaxed">
            <p>
              The catalog is built from official open data. We shortened it and
              sorted programs into fields ourselves, so the publishers
              don&apos;t endorse what you see here.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              {dataSources.map(({ country, name, href, licence }) => (
                <li key={country}>
                  {country}:{" "}
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-primary underline underline-offset-4"
                  >
                    {name}
                  </a>
                  {licence ? (
                    <>
                      , used under{" "}
                      <a
                        href={licence.href}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-primary underline underline-offset-4"
                      >
                        {licence.name}
                      </a>
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <ClosingBand
        title="See what's out there"
        description="Start with a country, a field or a name you already have in mind."
        action={
          <Button asChild size="lg" className={ON_BRAND}>
            <Link href="/universities">Browse universities</Link>
          </Button>
        }
      />
    </>
  );
}
