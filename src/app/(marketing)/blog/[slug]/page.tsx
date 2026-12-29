import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostFigure } from "@/components/marketing/figures";
import { Container } from "@/components/marketing/layout";
import { PostMeta, PostTeaser } from "@/components/marketing/post-list";
import { formatPostDate, getPost, posts } from "@/content/posts";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  return { title: post?.title, description: post?.summary };
}

const prose =
  "text-lg leading-relaxed [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:leading-tight [&_h2]:tracking-tight [&_li]:pl-1.5 [&_ol]:my-5 [&_ol]:list-decimal [&_ol]:space-y-3 [&_ol]:pl-6 [&_p]:my-5 [&_table]:my-6 [&_table]:w-full [&_table]:text-left [&_td]:border-b [&_td]:py-3 [&_td]:pr-4 [&_th]:border-b [&_th]:py-3 [&_th]:pr-4 [&_th]:text-base [&_th]:font-semibold [&_ul]:my-5 [&_ul]:list-disc [&_ul]:space-y-3 [&_ul]:pl-6 [&>*:first-child]:mt-0";

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();

  const related = [
    ...posts.filter((p) => p !== post && p.topic === post.topic),
    ...posts.filter((p) => p.topic !== post.topic),
  ].slice(0, 3);

  return (
    <>
      <Container>
        <article className="mx-auto max-w-[44rem] pb-16 pt-10 lg:pb-24 lg:pt-14">
          <Link
            href="/blog"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            All posts
          </Link>
          <h1 className="mt-5 text-balance text-4xl font-bold leading-[1.08] tracking-[-0.03em] sm:text-5xl">
            {post.title}
          </h1>
          <p className="mt-5 text-xl leading-relaxed text-muted-foreground">
            {post.summary}
          </p>
          <PostMeta post={post} />
          <PostFigure id={post.figure} className="my-10 p-7 sm:p-12" />
          <div className={prose}>{post.body}</div>

          {post.sources.length > 0 ? (
            <aside className="mt-14 border-t pt-6">
              <h2 className="font-semibold">Sources</h2>
              <p className="mt-1 text-muted-foreground">
                Checked {formatPostDate(post.date)}. Rules change, so confirm
                them on the official page before you act.
              </p>
              <ul className="mt-3 grid gap-2">
                {post.sources.map((source) => (
                  <li key={source.href}>
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </article>
      </Container>

      <section className="border-t bg-secondary-50 dark:bg-card">
        <Container className="py-16">
          <h2 className="text-2xl font-semibold tracking-tight">Read next</h2>
          <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-3">
            {related.map((item) => (
              <PostTeaser key={item.slug} post={item} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
