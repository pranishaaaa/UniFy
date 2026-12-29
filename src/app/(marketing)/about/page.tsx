import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ClosingBand,
  Container,
  ON_GREEN,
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
    text: "If a listing has no tuition or location, we say so. We don't fill the gap with an estimate.",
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
              length, credits, tuition range and modules, so two universities in
              two countries can sit in the same table. When you&apos;ve chosen,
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

      <ClosingBand
        title="See what's out there"
        description="Start with a country, a field or a name you already have in mind."
        action={
          <Button asChild size="lg" className={ON_GREEN}>
            <Link href="/universities">Browse universities</Link>
          </Button>
        }
      />
    </>
  );
}
