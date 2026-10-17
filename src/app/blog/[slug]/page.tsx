import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, CalendarIcon, UserRoundIcon } from "lucide-react";
import { getBlog } from "@/lib/api";
import { excerpt, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { post } = await getBlog(slug);
  if (!post) return { title: "Blog Post" };
  return {
    title: post.title,
    description: excerpt(post.excerpt ?? post.body, 150),
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const { post, latest } = await getBlog(slug);

  if (!post) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link
        href="/blog"
        className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeftIcon className="size-4" />
        Back to Blog
      </Link>

      <article>
        <header className="flex flex-col gap-3">
          {post.category && (
            <Badge variant="secondary" className="w-fit bg-primary/10 text-primary">
              {post.category.name}
            </Badge>
          )}
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            {post.author_name && (
              <span className="flex items-center gap-1.5">
                <UserRoundIcon className="size-4" />
                {post.author_name}
              </span>
            )}
            {post.published_at && (
              <span className="flex items-center gap-1.5">
                <CalendarIcon className="size-4" />
                {formatDate(post.published_at)}
              </span>
            )}
          </div>
        </header>

        {post.cover_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.cover_image}
            alt={post.title}
            className="my-6 aspect-video w-full rounded-2xl object-cover"
          />
        )}

        <div
          className="prose-storefront max-w-none text-[15px] leading-relaxed text-foreground [&_h1]:my-4 [&_h1]:text-2xl [&_h2]:my-4 [&_h2]:text-xl [&_h3]:my-3 [&_h3]:text-lg [&_p]:my-3 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_img]:my-4 [&_img]:rounded-xl"
          dangerouslySetInnerHTML={{ __html: post.body ?? "" }}
        />
      </article>

      {latest.length > 0 && (
        <section className="mt-14 border-t pt-8">
          <h2 className="mb-5 text-xl font-extrabold text-foreground">
            Latest Posts
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {latest.map((item) => (
              <Link
                key={item.id}
                href={`/blog/${item.slug}`}
                className="group flex flex-col gap-1 rounded-xl border bg-card p-4 transition-shadow hover:shadow-md"
              >
                <span className="line-clamp-2 text-sm font-semibold text-foreground group-hover:text-primary">
                  {item.title}
                </span>
                {item.published_at && (
                  <span className="text-xs text-muted-foreground">
                    {formatDate(item.published_at)}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}