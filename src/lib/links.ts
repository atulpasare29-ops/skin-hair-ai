/** Pure link helpers — safe to import from client components. */

/** URL-friendly slug for a product name (used when the backend has no slug). */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Canonical product URL: `/products/<slug>-<id>`.
 * The id keeps every URL unique and resolvable without backend slug data.
 */
export function productHref(product: {
  slug?: string | null;
  id: number;
  name?: string;
}): string {
  const base =
    (product.slug && product.slug.trim()) ||
    (product.name ? slugify(product.name) : "") ||
    "product";
  return `/products/${base}-${product.id}`;
}
