import type { Metadata } from "next";
import Link from "next/link";
import { PostFigure } from "@/components/marketing/figures";
import { Container, PageIntro } from "@/components/marketing/layout";
import { PostMeta, PostTeaser } from "@/components/marketing/post-list";
import { posts } from "@/content/posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Short guides to choosing a university, applying and paying for it.",
};

export default function BlogPage() {
  const [lead, ...rest] = posts;

  return (
    <Container className="pb-20 lg:pb-28">
      <PageIntro title="Blog">
        <p>
          Short guides to choosing, applying and paying. When we quote a rule,
          we link the official page.
        </p>
      </PageIntro>

      <article className="group relative grid items-center gap-x-12 gap-y-6 lg:grid-cols-[1.2fr_1fr]">
        <PostFigure
          id={lead.figure}
          className="p-8 sm:aspect-[16/10] sm:p-14"
        />
        <div>
          <h2 className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            <Link
              href={`/blog/${lead.slug}`}
              className="outline-none after:absolute after:inset-0 after:rounded-xl group-hover:underline group-hover:decoration-primary group-hover:underline-offset-4 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/40"
            >
              {lead.title}
            </Link>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            {lead.summary}
          </p>
          <PostMeta post={lead} />
        </div>
      </article>

      <div className="mt-16 grid gap-x-8 gap-y-14 border-t pt-14 md:grid-cols-2 lg:grid-cols-6">
        {rest.map((post, index) => (
          // Two wide, then rows of three, so five posts leave no gap.
          <div
            key={post.slug}
            className={index < 2 ? "lg:col-span-3" : "lg:col-span-2"}
          >
            <PostTeaser post={post} wide={index < 2} />
          </div>
        ))}
      </div>
    </Container>
  );
}
