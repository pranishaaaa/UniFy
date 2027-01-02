import type { Metadata } from "next";
import Link from "next/link";
import {
  ClosingBand,
  Container,
  ON_BRAND,
  PageIntro,
  SectionTitle,
} from "@/components/marketing/layout";
import {
  ApplyExample,
  CompareExample,
  SearchExample,
  StatusExample,
} from "@/components/marketing/product-examples";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "Search, compare, apply and hear back: what happens at each step on UniFy.",
};

const steps = [
  {
    title: "Search for what you want to study",
    text: "Start from a program if you know the field, or from a country if you know the place. Each program page lists the length, credits and yearly tuition where they are published.",
    link: { label: "Browse programs", href: "/programs" },
    example: <SearchExample />,
  },
  {
    title: "Compare up to three universities",
    text: "Press Compare on any university card. You get one table with programs, degree types and tuition, and the strongest value in a row is marked.",
    link: { label: "Open compare", href: "/universities/compare" },
    example: <CompareExample />,
  },
  {
    title: "Apply to a program",
    text: "Write your statement, up to 4,000 characters, and add links to your documents. You can apply once to each program, so check it before you send it.",
    link: {
      label: "How to shorten your list first",
      href: "/blog/build-a-shortlist",
    },
    example: <ApplyExample />,
  },
  {
    title: "Follow the decision",
    text: "The university reviews your application and accepts or rejects it. The status in your applications list changes when they do, and you can message them at any point.",
    link: { label: "Sign in to see yours", href: "/profile/applications" },
    example: <StatusExample />,
  },
];

const statuses = [
  { status: "Pending", text: "The university has it and hasn't decided yet." },
  {
    status: "Accepted",
    text: "You have a place. Watch for next steps from the university.",
  },
  {
    status: "Rejected",
    text: "This program said no. Your other applications aren't affected.",
  },
  { status: "Expired", text: "The application closed without a decision." },
];

export default function HowItWorksPage() {
  return (
    <>
      <Container>
        <PageIntro title="Four steps, from a blank search to a decision">
          <p>
            You can do the first two without an account. Here&apos;s what
            happens at each step.
          </p>
        </PageIntro>

        <ol className="border-t">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="grid items-center gap-x-16 gap-y-8 border-b py-12 lg:grid-cols-2 lg:py-16"
            >
              <div className="flex gap-5">
                <span
                  aria-hidden
                  className="text-3xl font-bold leading-none text-primary"
                >
                  {index + 1}
                </span>
                <div>
                  <h2 className="text-balance text-2xl font-semibold leading-tight tracking-tight">
                    {step.title}
                  </h2>
                  <p className="mt-3 max-w-prose text-lg leading-relaxed text-muted-foreground">
                    {step.text}
                  </p>
                  <Link
                    href={step.link.href}
                    className="mt-4 inline-block font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {step.link.label}
                  </Link>
                </div>
              </div>
              <div className="w-full max-w-lg lg:justify-self-end">
                {step.example}
              </div>
            </li>
          ))}
        </ol>
      </Container>

      <Container className="py-16 lg:py-24">
        <SectionTitle>With or without an account</SectionTitle>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left">
            <thead>
              <tr className="border-b">
                <th className="py-3 pr-4 font-medium text-muted-foreground">
                  What you can do
                </th>
                <th className="w-1/4 py-3 pr-4 font-semibold">Visitor</th>
                <th className="w-1/4 py-3 font-semibold">Student account</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Search and compare", "Yes", "Yes"],
                ["Apply with the full form", "Yes", "Yes"],
                ["Fill in contact details automatically", "No", "Yes"],
                ["Track applications", "No", "Yes"],
                ["Save, review and message universities", "No", "Yes"],
              ].map(([action, visitor, student]) => (
                <tr key={action} className="border-b">
                  <td className="py-4 pr-4">{action}</td>
                  <td
                    className={
                      visitor === "No"
                        ? "py-4 pr-4 text-muted-foreground"
                        : "py-4 pr-4 font-medium"
                    }
                  >
                    {visitor}
                  </td>
                  <td className="py-4 font-medium">{student}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-16 text-2xl font-semibold tracking-tight">
          What each status means
        </h2>
        <dl className="mt-6 border-t">
          {statuses.map(({ status, text }) => (
            <div
              key={status}
              className="grid gap-2 border-b py-4 sm:grid-cols-[10rem_1fr] sm:items-center"
            >
              <dt>
                <StatusBadge status={status} />
              </dt>
              <dd className="text-muted-foreground">{text}</dd>
            </div>
          ))}
        </dl>
      </Container>

      <ClosingBand
        title="Start with a search"
        description="You can create an account later, when you find something worth saving."
        action={
          <Button asChild size="lg" className={ON_BRAND}>
            <Link href="/programs">Browse programs</Link>
          </Button>
        }
      />
    </>
  );
}
