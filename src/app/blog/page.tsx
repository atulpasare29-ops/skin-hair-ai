import { getBlogPosts } from "@/lib/api";
import type { BlogPost } from "@/lib/types";
import { BlogHero } from "@/components/blog/blog-hero";
import { FiltersBar } from "@/components/blog/filters-bar";
import { BlogGrid } from "@/components/blog/blog-grid";
import { Pagination } from "@/components/blog/pagination";
import { BlogCtaStrip } from "@/components/blog/cta-strip";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Treatments, Tips & Advice",
  description:
    "Articles on skin, hair, laser, and obesity treatments from Dr. Richa's Unique Clinic — preventive tips, technology deep-dives, and expert guidance.",
};

const PER_PAGE = 12;

type SearchParams = {
  type?: string;
  sort?: string;
  page?: string;
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { type, sort = "latest", page } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  let posts: BlogPost[] = [];
  let total = 0;
  let apiError: string | null = null;

  try {
    const data = await getBlogPosts({
      type: type || undefined,
      sort,
      page: currentPage,
      per_page: PER_PAGE,
    });
    posts = data.posts;
    total = data.total || posts.length;
  } catch (err) {
    apiError = err instanceof Error ? err.message : "Unknown error";
    console.error("[BlogPage] API error:", err);
  }

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const showingFrom = total === 0 ? 0 : (currentPage - 1) * PER_PAGE + 1;
  const showingTo = Math.min(currentPage * PER_PAGE, total);

  return (
    <>
      <BlogHero />
      <FiltersBar />

      <section id="blog-grid" className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
        {apiError && (
          <div className="mb-4 rounded-2xl border border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
            <p className="font-bold">Couldn&apos;t load articles.</p>
            <p className="mt-1 text-xs">{apiError}</p>
          </div>
        )}

        <BlogGrid posts={posts} />

        <p className="mt-6 text-xs text-muted-foreground">
          Showing {showingFrom} to {showingTo} of {total} results
        </p>

        <Pagination page={currentPage} totalPages={totalPages} />
      </section>

      <BlogCtaStrip />
    </>
  );
}
