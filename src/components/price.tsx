import { formatINR } from "@/lib/format";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Price({
  product,
  className,
}: {
  product: Pick<Product, "price" | "selling_price" | "has_discount" | "discount_percentage">;
  className?: string;
}) {
  if (product.selling_price == null) {
    return (
      <span className={cn("font-semibold text-foreground", className)}>
        Request price
      </span>
    );
  }

  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2", className)}>
      <span className="font-semibold text-foreground">
        {formatINR(product.selling_price)}
      </span>
      {product.has_discount && product.price != null && (
        <>
          <span className="text-sm text-muted-foreground line-through">
            {formatINR(product.price)}
          </span>
          {product.discount_percentage != null && (
            <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-xs font-semibold text-red-600">
              {product.discount_percentage}% OFF
            </span>
          )}
        </>
      )}
    </span>
  );
}