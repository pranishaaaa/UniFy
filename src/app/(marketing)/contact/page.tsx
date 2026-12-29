import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/marketing/contact-form";
import { Container } from "@/components/marketing/layout";
import { CONTACT_EMAIL } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with UniFy.",
};

const link =
  "font-medium text-primary underline underline-offset-4 [overflow-wrap:anywhere]";

export default function ContactPage() {
  return (
    <Container className="grid gap-x-20 gap-y-12 pb-20 pt-12 lg:grid-cols-[1fr_1.1fr] lg:pb-28 lg:pt-20">
      <div>
        <h1 className="text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
          Talk to us
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
          Tell us what you need and we&apos;ll point you to the right place. You
          can also write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
            {CONTACT_EMAIL}
          </a>
          .
        </p>
        <dl className="mt-12 max-w-md">
          <div className="border-t py-5">
            <dt className="font-semibold">About an application you sent</dt>
            <dd className="mt-1 leading-relaxed text-muted-foreground">
              Ask the university, because they make the decision.{" "}
              <Link href="/chat" className={link}>
                Open messages
              </Link>
            </dd>
          </div>
          <div className="border-t py-5">
            <dt className="font-semibold">How something works</dt>
            <dd className="mt-1 leading-relaxed text-muted-foreground">
              It may already be answered.{" "}
              <Link href="/help" className={link}>
                Read help
              </Link>
            </dd>
          </div>
          <div className="border-y py-5">
            <dt className="font-semibold">Adding your university</dt>
            <dd className="mt-1 leading-relaxed text-muted-foreground">
              You can create the account yourself.{" "}
              <Link href="/for-universities" className={link}>
                For universities
              </Link>
            </dd>
          </div>
        </dl>
      </div>
      <ContactForm />
    </Container>
  );
}
