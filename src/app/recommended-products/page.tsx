import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { getProductRecommendations } from "@/lib/api";
import type { UserRecommendationGroup } from "@/lib/api/types";
import { getSession } from "@/lib/session";
import { mapAnalysisProducts } from "@/lib/product-map";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Your Recommended Products",
  description: "All products recommended for you based on your AI analysis.",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

const SECTIONS: {
  key: "skin" | "hair" | "weight";
  title: string;
  description: string;
}[] = [
  {
    key: "skin",
    title: "Skin Care",
    description: "Products matched to your skin analysis.",
  },
  {
    key: "hair",
    title: "Hair Care",
    description: "Products matched to your hair analysis.",
  },
  {
    key: "weight",
    title: "Weight Management",
    description: "Products matched to your weight management plan.",
  },
];

export default async function RecommendedProductsPage() {
  const session = await getSession();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent("/recommended-products")}`);
  }

  let failed = false;
  let payload: Awaited<ReturnType<typeof getProductRecommendations>> | null =
    null;
  try {
    payload = await getProductRecommendations(session.userId, session.token, 20);
  } catch {
    failed = true;
  }

  const groups = SECTIONS.map(({ key, title, description }) => {
    const group = payload?.[key] as UserRecommendationGroup | null | undefined;
    return {
      key,
      title,
      description,
      products: mapAnalysisProducts(group?.recommended_products),
    };
  }).filter((group) => group.products.length > 0);

  const total = groups.reduce((sum, group) => sum + group.products.length, 0);
  const displayName = payload?.user?.name?.trim() || session.mobile || "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-12">
      <div className="rounded-3xl border border-orange-100/60 bg-[#FFF8F3] p-6 sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold text-primary">
          <Sparkles className="size-3.5" />
          Personalised for you
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-foreground sm:text-3xl">
          Your Recommended Products
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          {displayName ? `${displayName}, these` : "These"} products were picked
          for you based on your AI analysis. Add your favourites to the cart.
        </p>
      </div>

      {total === 0 ? (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center">
          <p className="text-muted-foreground">
            {failed
              ? "We couldn't load your recommendations right now. Please try again."
              : "You don't have any product recommendations yet."}
          </p>
          <Button
            asChild
            className="rounded-full bg-primary hover:bg-primary/90"
          >
            <Link href="/ai-analyser">
              <Sparkles className="size-4" />
              Start AI Analysis
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {groups.map((group) => (
            <section key={group.key}>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-foreground sm:text-xl">
                    {group.title}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {group.description}
                  </p>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-semibold text-muted-foreground">
                  {group.products.length} product
                  {group.products.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {group.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
