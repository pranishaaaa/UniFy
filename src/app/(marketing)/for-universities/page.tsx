import type { Metadata } from "next";
import Link from "next/link";
import {
  ClosingBand,
  Container,
  ON_GREEN,
  SectionTitle,
} from "@/components/marketing/layout";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "For universities",
  description:
    "Review applications, answer students and read their reviews in one dashboard.",
};

const inbox = [
  {
    program: "Master in Data Science",
    detail: "Normal application",
    status: "Pending",
  },
  {
    program: "Bachelor in Law",
    detail: "Quick application",
    status: "Pending",
  },
  {
    program: "Master in Data Science",
    detail: "Normal application",
    status: "Accepted",
  },
  {
    program: "PhD in Medicine",
    detail: "Normal application",
    status: "Rejected",
  },
];

const tools = [
  {
    title: "Applications",
    text: "Each one arrives with the student's contact details, education, statement and document links. Accept or reject it, and the student sees the new status.",
  },
  {
    title: "Messages",
    text: "Students can ask a question before or after they apply. Replies stay in one conversation per student.",
  },
  {
    title: "Reviews",
    text: "Read what students say about you, with the rating breakdown they see on your page.",
  },
  {
    title: "Your listing",
    text: "Programs appear with modules, credits, length, tuition and scholarships, in the same format as every other university. Students can compare you fairly.",
  },
];

export default function ForUniversitiesPage() {
  return (
    <>
      <section className="bg-primary-800 text-white">
        <Container className="grid items-center gap-x-16 gap-y-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              Meet students while they&apos;re still deciding
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-primary-100">
              Students find you by field, country and cost. You get their
              applications and questions in one dashboard.
            </p>
            <Button asChild size="lg" className={`mt-8 ${ON_GREEN}`}>
              <Link href="/register?as=university">
                Create a university account
              </Link>
            </Button>
          </div>
          <div
            role="img"
            aria-label="Example of the applications list in the university dashboard"
            className="rounded-xl bg-background p-5 text-foreground sm:p-6"
          >
            <p className="pb-3 font-semibold">Applications</p>
            {inbox.map((row, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 border-t py-3.5 last:pb-0"
              >
                <div>
                  <p className="font-medium">{row.program}</p>
                  <p className="text-sm text-muted-foreground">{row.detail}</p>
                </div>
                <StatusBadge status={row.status} />
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container className="grid gap-x-16 gap-y-8 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-24">
        <SectionTitle>What your admissions team gets</SectionTitle>
        <dl>
          {tools.map(({ title, text }) => (
            <div key={title} className="border-t py-6 last:border-b">
              <dt className="text-xl font-semibold tracking-tight">{title}</dt>
              <dd className="mt-2 max-w-prose leading-relaxed text-muted-foreground">
                {text}
              </dd>
            </div>
          ))}
        </dl>
      </Container>

      <section className="border-t bg-secondary-50 dark:bg-card">
        <Container className="grid gap-x-16 gap-y-6 py-16 lg:grid-cols-[1fr_1.6fr] lg:py-20">
          <SectionTitle>What students see</SectionTitle>
          <div className="max-w-prose space-y-5 text-lg leading-relaxed">
            <p>
              Universities are listed in the same format, and nobody can pay to
              be placed higher. In a comparison, the marked value is the lowest
              tuition or the widest choice of programs.
            </p>
            <p>
              A complete listing does better. If tuition is empty, students see
              &ldquo;Not published&rdquo; next to universities that show theirs.
            </p>
          </div>
        </Container>
      </section>

      <ClosingBand
        title="Get your university on UniFy"
        description="You need your university's name, its location and an email address."
        action={
          <Button asChild size="lg" className={ON_GREEN}>
            <Link href="/register?as=university">
              Create a university account
            </Link>
          </Button>
        }
      />
    </>
  );
}
