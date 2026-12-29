import Link from "next/link";
import { formatPostDate, type Post } from "@/content/posts";
import { PostFigure } from "@/components/marketing/figures";

export function PostTeaser({
  post,
  wide = false,
}: {
  post: Post;
  wide?: boolean;
}) {
  return (
    <article className="group relative">
      <PostFigure
        id={post.figure}
        className={
          wide ? "aspect-[4/3] lg:aspect-[2/1] lg:px-16" : "aspect-[4/3]"
        }
      />
      <h3 className="mt-5 text-balance text-xl font-semibold leading-snug tracking-tight">
        <Link
          href={`/blog/${post.slug}`}
          className="outline-none after:absolute after:inset-0 after:rounded-xl group-hover:underline group-hover:decoration-primary group-hover:underline-offset-4 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/40"
        >
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 leading-relaxed text-muted-foreground">
        {post.summary}
      </p>
      <PostMeta post={post} />
    </article>
  );
}

export function PostMeta({ post }: { post: Post }) {
  return (
    <p className="mt-3 flex gap-4 text-sm text-muted-foreground">
      <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      <span>{post.minutes} min read</span>
    </p>
  );
}
