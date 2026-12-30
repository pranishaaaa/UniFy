import Link from "next/link";
import {
  ClosingBand,
  Container,
  ON_BRAND,
  SectionTitle,
} from "@/components/marketing/layout";
import { HomeHero } from "@/components/marketing/home-hero";
import { PostTeaser } from "@/components/marketing/post-list";
import { ProductTour } from "@/components/marketing/product-tour";
import { Button } from "@/components/ui/button";
import { posts } from "@/content/posts";
import { CatalogRepository } from "@/repositories/catalog.repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const summary = await CatalogRepository.getSummary();
  const fields = summary.fields.slice(0, 10);

  return (
    <>
      <HomeHero
        countries={summary.countries}
        universities={summary.universities}
      />

      <section className="overflow-hidden bg-primary-900 text-white">
        <Container className="py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6 pb-12 lg:pb-16">
            <h2 className="max-w-3xl text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
              From first search to a decision, in one place
            </h2>
            <Button asChild size="lg" className={ON_BRAND}>
              <Link href="/features">See all features</Link>
            </Button>
          </div>
          <ProductTour />
        </Container>
      </section>

      {fields.length > 0 ? (
        <section>
          <Container className="grid gap-x-16 gap-y-8 py-20 lg:grid-cols-[1fr_2fr] lg:py-28">
            <div>
              <SectionTitle>What do you want to study?</SectionTitle>
              <p className="mt-4 text-lg text-muted-foreground">
                Pick a field to see every program in it, from bachelor to PhD.
              </p>
              <Button variant="outline" asChild className="mt-6">
                <Link href="/programs">Browse all programs</Link>
              </Button>
            </div>
            <ul className="grid sm:grid-cols-2 sm:gap-x-10">
              {fields.map(({ name, count }) => (
                <li key={name} className="border-b">
                  <Link
                    href={`/programs?field=${encodeURIComponent(name)}`}
                    className="flex items-baseline justify-between gap-4 py-4 outline-none transition-colors hover:text-primary focus-visible:bg-muted"
                  >
                    <span className="text-lg font-semibold tracking-tight sm:text-xl">
                      {name}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {count.toLocaleString("en-US")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      <section className="border-t">
        <Container className="py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionTitle>Know this before you apply</SectionTitle>
            <Button variant="outline" asChild>
              <Link href="/blog">Read the blog</Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-3">
            {posts.slice(0, 3).map((post) => (
              <PostTeaser key={post.slug} post={post} />
            ))}
          </div>
        </Container>
      </section>

      <ClosingBand
        title="Ready to start your list?"
        description="Browsing is open to everyone. A student account lets you save universities, apply faster and message them."
        action={
          <div className="flex flex-col gap-4">
            <Button asChild size="lg" className={ON_BRAND}>
              <Link href="/register">Create a student account</Link>
            </Button>
            <Link
              href="/for-universities"
              className="text-sm font-medium text-primary-100 underline-offset-4 hover:underline"
            >
              I work at a university
            </Link>
          </div>
        }
      />
    </>
  );
}
