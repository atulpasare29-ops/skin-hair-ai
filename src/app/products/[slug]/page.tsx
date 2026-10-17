import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { BadgeCheckIcon, ChevronRightIcon, ShoppingBagIcon } from "lucide-react";
import { resolveProductParam } from "@/lib/api";
import { excerpt } from "@/lib/format";
import { productHref } from "@/lib/links";
import type { Product } from "@/lib/types";
import { AddToCart } from "@/components/add-to-cart";
import { Price } from "@/components/price";
import { ProductCard } from "@/components/product-card";
import { ProductImageCarousel } from "@/components/product-image-carousel";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await resolveProductParam(slug);
  if (!product) return { title: "Product" };
  return {
    title: product.name,
    description: excerpt(product.description, 150),
  };
}

function RichText({ html }: { html: string | null }) {
  if (!html) return null;
  return (
    <div
      className="prose-storefront text-sm leading-relaxed text-foreground [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:my-1 [&_strong]:font-bold [&_h1]:text-xl [&_h2]:text-lg [&_h3]:text-base"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default async function ProductDetail({ params }: Props) {
  const { slug } = await params;
  const { product, related } = await resolveProductParam(slug);

  if (!product) notFound();

  const canonical = productHref(product);
  if (canonical !== `/products/${slug}`) redirect(canonical);

  const images = (
    product.images.length > 0 ? product.images : [product.image]
  ).filter((img): img is string => Boolean(img));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <nav className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/products" className="hover:text-primary">
          Products
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductImageCarousel images={images} name={product.name} />

        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            {product.category && (
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {product.category.name}
              </Badge>
            )}
            {product.is_expert_recommended && (
              <Badge className="bg-olive text-white hover:bg-olive">
                <BadgeCheckIcon />
                Expert Recommended
              </Badge>
            )}
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
            {product.name}
          </h1>

          <div className="flex items-center gap-3">
            <Price product={product} className="text-2xl" />
          </div>

          {product.recommendations_count > 0 && (
            <p className="text-sm text-muted-foreground">
              Recommended to {product.recommendations_count} patients
            </p>
          )}

          <div className="flex items-center gap-3">
            <AddToCart product={product} size="lg" />
            <Link
              href="/cart"
              className="inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-medium transition-colors hover:bg-muted"
            >
              <ShoppingBagIcon className="size-4" />
              Go to Cart
            </Link>
          </div>

          {product.routine_frequency && (
            <p className="rounded-xl bg-cream p-3 text-sm">
              <span className="font-semibold text-foreground">
                Routine:
              </span>{" "}
              <span className="text-muted-foreground">
                {product.routine_frequency}
              </span>
            </p>
          )}

          {product.description && (
            <section>
              <h2 className="mb-2 text-lg font-bold text-foreground">
                Description
              </h2>
              <RichText html={product.description} />
            </section>
          )}

          {product.benefits && (
            <section>
              <h2 className="mb-2 text-lg font-bold text-foreground">
                Benefits
              </h2>
              <RichText html={product.benefits} />
            </section>
          )}

          {product.how_to_use && (
            <section>
              <h2 className="mb-2 text-lg font-bold text-foreground">
                How to Use
              </h2>
              <RichText html={product.how_to_use} />
            </section>
          )}

          {product.ingredients && (
            <section>
              <h2 className="mb-2 text-lg font-bold text-foreground">
                Key Ingredients
              </h2>
              <RichText html={product.ingredients} />
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeading align="left" title="You May Also Like" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p: Product) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}