import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageIntro } from "@/components/marketing/layout";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Help",
  description: "Answers about searching, applying, accounts and messages.",
};

const groups = [
  {
    title: "Searching and comparing",
    items: [
      [
        "Do I need an account to browse?",
        "No. You can read every listing, compare universities and look at reviews without signing in.",
      ],
      [
        "How many universities can I compare?",
        "Up to three at a time. Press Compare on a university card, then open the comparison from the bar at the bottom of the page.",
      ],
      [
        "Which currency is tuition shown in?",
        "The currency in the listing, usually that of the country. Convert before you compare across countries.",
      ],
      [
        "Is the tuition for one year or the whole program?",
        "One academic year. For public universities in the United States, the lower figure is usually for residents of the state and the higher one for everyone else. Confirm your own rate with the university.",
      ],
    ],
  },
  {
    title: "Applying",
    items: [
      [
        "What's the difference between normal and quick apply?",
        "Quick apply takes your name, email and phone from your student account. With normal apply you type them in, and you don't need to be signed in.",
      ],
      [
        "How do I add documents?",
        "Paste links to them, one on each line. Normal apply needs at least one. Make sure anyone with the link can open the file, or the university won't be able to read it.",
      ],
      [
        "Can I apply to the same program twice?",
        "Not from the same account. You can apply to as many different programs as you like.",
      ],
      [
        "Who decides if I get in?",
        "The university. UniFy passes on your application and shows you the decision.",
      ],
      [
        "Does UniFy arrange my visa?",
        "No. We publish guides with links to the official pages, but you apply for a visa yourself.",
      ],
    ],
  },
  {
    title: "Your account",
    items: [
      [
        "Where do I see my applications?",
        "Sign in and open Applications. Each one shows its current status.",
      ],
      [
        "I applied without signing in. Can I track it?",
        "Not on UniFy. The university has the contact details you entered and can reach you there. Sign in before you apply if you want to follow the status.",
      ],
      [
        "Can I message a university before applying?",
        "Yes, with a student account. Open the university's page and choose Message university.",
      ],
    ],
  },
];

export default function HelpPage() {
  return (
    <Container className="pb-20 lg:pb-28">
      <PageIntro title="Help">
        <p>
          Short answers to common questions. For the full walkthrough, read{" "}
          <Link
            href="/how-it-works"
            className="font-medium text-primary underline underline-offset-4"
          >
            how it works
          </Link>
          .
        </p>
      </PageIntro>
      {groups.map((group) => (
        <section
          key={group.title}
          className="grid gap-x-16 gap-y-2 border-t py-10 lg:grid-cols-[1fr_2fr]"
        >
          <h2 className="pt-3 text-2xl font-semibold tracking-tight">
            {group.title}
          </h2>
          <Accordion type="multiple">
            {group.items.map(([question, answer]) => (
              <AccordionItem key={question} value={question}>
                <AccordionTrigger className="py-5 text-lg">
                  {question}
                </AccordionTrigger>
                <AccordionContent className="max-w-prose pb-6 text-base leading-relaxed text-muted-foreground">
                  {answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ))}
    </Container>
  );
}
