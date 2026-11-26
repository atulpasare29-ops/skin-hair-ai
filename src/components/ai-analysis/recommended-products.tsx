"use client";

import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useRef } from "react";
import { productHref } from "@/lib/links";
import type { Product } from "@/lib/types";
import { AddToCart } from "@/components/add-to-cart";
import { Price } from "@/components/price";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function RecommendedProducts({
  products,
  viewAllHref = "/recommended-products",
}: {
  products: Product[];
  viewAllHref?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = (dir: "left" | "right") => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -280 : 280, behavior: "smooth" });
  };

  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-foreground">
            ✨ Recommended for You
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Handpicked for you based on your AI analysis.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={viewAllHref}
            className="text-xs font-semibold text-primary hover:underline"
          >
            View All →
          </Link>
          {products.length > 1 && (
            <div className="hidden gap-2 sm:flex">
              <button
                onClick={() => scroll("left")}
                className="flex size-8 items-center justify-center rounded-full border bg-background hover:bg-secondary"
                aria-label="Previous"
              >
                <ChevronLeftIcon className="size-4" />
              </button>
              <button
                onClick={() => scroll("right")}
                className="flex size-8 items-center justify-center rounded-full border bg-background hover:bg-secondary"
                aria-label="Next"
              >
                <ChevronRightIcon className="size-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {products.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-4 text-xs text-muted-foreground">
          No product recommendations available right now.
        </p>
      ) : (
        <div
          ref={scroller}
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {products.map((p) => (
            <Card
              key={p.id}
              className="w-[220px] shrink-0 snap-start overflow-hidden rounded-2xl border"
            >
              <Link href={productHref(p)} className="block">
                <div className="relative aspect-square bg-muted -mt-4">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image}
                      alt={p.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange2/30 to-primary/20 text-4xl font-extrabold text-primary">
                      {p.name.charAt(0)}
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    Recommended
                  </span>
                </div>
              </Link>
              <CardContent className="p-4">
                <Link href={productHref(p)}>
                  <p className="line-clamp-2 text-sm font-bold text-foreground hover:text-primary">
                    {p.name}
                  </p>
                </Link>
                <div className="mt-2">
                  <Price product={p} className="text-lg font-extrabold" />
                </div>
                <div className="mt-3 flex gap-2">
                  <AddToCart
                    product={p}
                    size="sm"
                    className="flex-1 bg-primary hover:bg-primary/90"
                  />
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="flex-1 rounded-full"
                  >
                    <Link href={productHref(p)}>View</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
