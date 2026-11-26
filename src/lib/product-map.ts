import type { AnalysisProduct } from "@/lib/api/types";
import type { Product } from "@/lib/types";

/** Normalize a lightweight analyzer/recommendation product into a storefront Product. */
export function mapAnalysisProduct(p: AnalysisProduct): Product {
  const price = p.price ?? p.original_price ?? null;
  const discountPrice = p.discount_price ?? null;
  const hasDiscount =
    discountPrice != null && price != null && discountPrice < price;
  return {
    id: p.id,
    name: p.name ?? "Recommended product",
    slug: p.slug ?? null,
    product_type: null,
    description: p.description ?? null,
    ingredients: null,
    benefits: null,
    how_to_use: null,
    routine_frequency: null,
    price,
    discount_price: discountPrice,
    selling_price: hasDiscount ? discountPrice : price,
    has_discount: hasDiscount,
    discount_percentage: hasDiscount
      ? Math.round(((price - discountPrice) / price) * 100)
      : (p.discount_percentage ?? null),
    reward_points: null,
    images: p.image_url ? [p.image_url] : [],
    image: p.image_url ?? null,
    recommendations_count: 0,
    is_expert_recommended: true,
    category: null,
  };
}

export function mapAnalysisProducts(list?: AnalysisProduct[]): Product[] {
  return (list ?? [])
    .filter((p) => p && typeof p.id === "number")
    .map(mapAnalysisProduct);
}
