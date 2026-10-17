import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { BlogPost } from "@/lib/types";

export type { BlogPost };

export function BlogCard({ post }: { post: BlogPost }) {
  const href = post.slug ? `/blog/${post.slug}` : `/blog/${post.id}`;

  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <Card className="group flex flex-col overflow-hidden rounded-2xl border p-0">
      {/* Image */}
      <Link href={href} className="block">
        <div className="relative aspect-[4/3] bg-muted">
          {post.cover_image ? (
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
              No image
            </div>
          )}
        </div>
      </Link>

      {/* Body */}
      <CardContent className="flex flex-1 flex-col p-4">
        <Link href={href}>
          <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-foreground group-hover:text-primary sm:text-base">
            {post.title}
          </h3>
        </Link>

        {post.excerpt && (
          <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
            {post.excerpt}
          </p>
        )}

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          {date && (
            <time
              dateTime={post.published_at ?? undefined}
              className="text-[11px] text-muted-foreground"
            >
              {date}
            </time>
          )}

          <Link
            href={href}
            className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/5 px-3 py-1 text-[11px] font-bold text-primary transition hover:bg-primary/10"
          >
            Read More
            <ArrowRightIcon className="size-3" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
