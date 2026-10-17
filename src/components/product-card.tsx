import Link from "next/link";
import { productHref } from "@/lib/links";
import { excerpt } from "@/lib/format";
import type { Product } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AddToCart } from "@/components/add-to-cart";
import { Price } from "@/components/price";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Card className="group flex flex-col overflow-hidden border-none bg-card shadow-sm transition-shadow hover:shadow-md">
      <Link href={productHref(product)} className="block">
        {/* The container is a fixed square. overflow-hidden hides anything we push outside. */}
        <div className="relative aspect-square overflow-hidden bg-[#faf9f6] -mt-4">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              // scale-110 makes the image slightly larger to push the edges out
              // -translate-y-2 (or -mt-2) pulls the image up to hide the top whitespace
              // object-cover ensures it fills the space without distorting
              className="h-full w-full object-cover object-top scale-110 -translate-y-2 transition-transform duration-300 group-hover:scale-125"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange2/30 to-primary/20 text-4xl font-extrabold text-primary">
              {product.name.charAt(0)}
            </div>
          )}

          {/* Badges */}
          {product.discount_percentage != null && (
            <Badge className="absolute left-3 top-3 z-10 bg-red-600 text-white hover:bg-red-600">
              {product.discount_percentage}% OFF
            </Badge>
          )}
          {product.is_expert_recommended && (
            <Badge
              variant="secondary"
              className="absolute right-3 top-3 z-10 bg-olive text-white hover:bg-olive"
            >
              Expert Pick
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <Link href={productHref(product)}>
          <h3 className="line-clamp-2 font-bold leading-snug text-foreground group-hover:text-primary">
            {product.name}
          </h3>
        </Link>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {excerpt(product.description, 90)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <Price product={product} />
          <AddToCart product={product} size="sm" />
        </div>
      </div>
    </Card>
  );
}
