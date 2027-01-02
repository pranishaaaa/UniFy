import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import {
  ClosingBand,
  Container,
  ON_BRAND,
  PageIntro,
  SectionTitle,
} from "@/components/marketing/layout";
import { Screen } from "@/components/marketing/screen";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Search programs, compare universities, apply and follow every decision in one place.",
};

/** The screen is cut off by the panel's bottom edge, so it can be shown larger. */
function Panel({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-3xl px-6 pt-8 sm:px-10 sm:pt-10",
        className,
      )}
    >
      <h2 className="text-balance text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">
        {title}
      </h2>
      <p className="mt-3 max-w-xl text-lg leading-relaxed opacity-80">{text}</p>
      <div className="mt-8 grow sm:mt-10">{children}</div>
    </article>
  );
}

const also = [
  {
    title: "Module lists",
    text: "See what each semester teaches, with credits, where the university has added it.",
  },
  {
    title: "Student reviews",
    text: "Ratings and comments from students, with the full breakdown from one to five stars.",
  },
  {
    title: "Direct messages",
    text: "Ask a university your question and keep the answers in one conversation.",
  },
  {
    title: "Saved universities",
    text: "Keep a shortlist and send it straight to the comparison.",
  },
  {
    title: "Quick apply",
    text: "Use the name, email and phone from your account instead of typing them again.",
  },
  {
    title: "Light and dark",
    text: "Follows your device, or switch it yourself from the top bar.",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <Container>
        <PageIntro title="Everything between “maybe” and “I got in”">
          <p>
            UniFy covers the whole path: finding programs, weighing them up,
            applying and hearing back.
          </p>
        </PageIntro>

        <div className="grid gap-5 lg:grid-cols-2">
          <Panel
            title="Compare universities without a spreadsheet"
            text="Pick up to three. Programs, degrees and tuition line up in one table, and the strongest values are marked."
            className="bg-primary-800 text-white lg:col-span-2 lg:px-16 lg:pt-16"
          >
            <Screen
              id="compare"
              alt="Three universities compared by location, programs, degrees and tuition"
              sizes="(min-width: 1280px) 1100px, 170vw"
              priority
              className="aspect-[16/9] w-[170%] rounded-b-none border-b-0 sm:w-full"
            />
          </Panel>
          <Panel
            title="Search by what you want to study"
            text="Choose a field, a degree and a country. Length and tuition are in the list, so you can skip what doesn't fit."
            className="bg-primary-100 dark:bg-primary-950"
          >
            <Screen
              id="search"
              alt="Program search filtered to master's degrees in data science in the United Kingdom"
              sizes="(min-width: 1024px) 900px, 160vw"
              className="aspect-[4/3] w-[150%] rounded-b-none border-b-0 [&_img]:h-full [&_img]:w-auto [&_img]:max-w-none"
            />
          </Panel>
          <Panel
            title="Read one clear page per program"
            text="Every program has the same layout, and it says so when a length, credit total or fee isn't published."
            className="bg-secondary-100 dark:bg-card"
          >
            <Screen
              id="program"
              alt="Program page for a master's in data science with duration, tuition and credits"
              sizes="(min-width: 1024px) 900px, 160vw"
              className="aspect-[4/3] w-[150%] rounded-b-none border-b-0 [&_img]:h-full [&_img]:w-auto [&_img]:max-w-none"
            />
          </Panel>
          <Panel
            title="Know where every application stands"
            text="Apply from the program page, then follow each decision in one list you can search."
            className="bg-secondary-900 text-white lg:col-span-2 lg:px-16 lg:pt-16"
          >
            <Screen
              id="applications"
              alt="List of applications with accepted, pending and rejected statuses"
              sizes="(min-width: 1280px) 1100px, 170vw"
              className="aspect-[16/9] w-[170%] rounded-b-none border-b-0 sm:w-full"
            />
          </Panel>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Universities in these screens are fictional.
        </p>
      </Container>

      <Container className="py-20 lg:py-28">
        <SectionTitle>Also included</SectionTitle>
        <dl className="mt-10 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {also.map(({ title, text }) => (
            <div key={title} className="border-t py-6">
              <dt className="text-lg font-semibold tracking-tight">{title}</dt>
              <dd className="mt-2 leading-relaxed text-muted-foreground">
                {text}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-lg">
          Work at a university?{" "}
          <Link
            href="/for-universities"
            className="font-medium text-primary underline underline-offset-4"
          >
            See what your team gets
          </Link>
          .
        </p>
      </Container>

      <ClosingBand
        title="Try it with a program you like"
        description="Search and comparison are open to everyone. You don't need an account."
        action={
          <Button asChild size="lg" className={ON_BRAND}>
            <Link href="/programs">Browse programs</Link>
          </Button>
        }
      />
    </>
  );
}
