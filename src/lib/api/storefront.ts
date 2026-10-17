import {
  apiFetch,
  getEnvelope,
  qs,
  type ApiEnvelope,
  unwrap,
} from "./client";
import type {
  BlogPayload,
  BlogPost,
  BlogsPayload,
  HomePayload,
  Pagination,
  ProductPayload,
  ProductsPayload,
  SiteSettings,
  TreatmentsPayload,
} from "@/lib/types";

export const DEFAULT_SETTINGS: SiteSettings = {
  site: {
    name: "Dr. Richa's Unique Clinic",
    logo: "",
    logo_alt: "Dr. Richa's Unique Clinic",
    tagline: "©2026 | Dr. Richa Jain Clinic. All Rights Reserved.",
  },
  header: {
    cta_text: "Book Consultation",
    cta_url: "",
    cta_path: "book-consultation",
  },
  contact: {
    address:
      "Head Clinic: 36, Gandhi Grain Market, Opp. Metro Pillar No. 68, Telephone Exchange Sq, Nagpur - 440008\nBranch Clinic: Plot No. 69, Lane No. 1, Rahate Colony Sq, Wardha Road, Nagpur - 440022",
    phone: "Head: 9422880029, 8237711124\nBranch: 8237711124, 8793717826",
    email: "dr.richasuniqueclinic022@gmail.com",
    whatsapp_number: "919422880029",
    whatsapp_text: "Hi! I would like to book a consultation.",
    whatsapp_url:
      "https://wa.me/919422880029?text=Hi!%20I%20would%20like%20to%20book%20a%20consultation.",
    map_embed_url: "",
    locations: [],
  },
  social: {
    instagram: "https://www.instagram.com/dr.richasuniqueclinic",
    youtube: "https://youtube.com/@drrichasuniqueclinic",
    facebook: "https://www.facebook.com/dr.richasuniqueclinicnagpur/",
    whatsapp: "https://wa.me/919422880029",
  },
};

/** UI pill value -> backend category slug (blogs & treatments share slugs). */
export const CATEGORY_SLUGS: Record<string, string> = {
  skin: "skin-care",
  laser: "laser",
  hair: "hair-care",
  weight: "weight-loss",
};

// ---------- Settings / Home ----------

export function getSettings(): Promise<SiteSettings> {
  return getEnvelope<SiteSettings>("/storefront/settings", DEFAULT_SETTINGS);
}

export function getHome(): Promise<HomePayload> {
  return getEnvelope<HomePayload>("/storefront/home", {
    best_selling: [],
    testimonials: [],
  });
}

// ---------- Products ----------

export function getProducts(params?: {
  type?: string;
  q?: string;
  sort?: string;
  category?: string;
  page?: string | number;
  per_page?: string | number;
}): Promise<ProductsPayload> {
  const search = qs({
    type: params?.type,
    q: params?.q,
    sort: params?.sort,
    category: params?.category,
    page: params?.page,
    per_page: params?.per_page,
  });

  return getEnvelope<ProductsPayload>(`/storefront/products${search}`, {
    filters: {
      type: params?.type ?? "",
      q: params?.q ?? "",
      sort: params?.sort ?? "popularity",
      category: params?.category ?? "",
      per_page: 12,
    },
    products: [],
    pagination: { current_page: 1, per_page: 12, total: 0, last_page: 1 },
  });
}

export function getProduct(slugOrId: string | number): Promise<ProductPayload> {
  return getEnvelope<ProductPayload>(`/storefront/products/${slugOrId}`, {
    product: undefined as never,
    related: [],
  });
}

/**
 * Resolves a product detail route param.
 * Accepts a backend slug, a numeric id, or the canonical `<slug>-<id>` link
 * produced by `productHref` (falls back to the trailing id when the backend
 * does not know the slug).
 */
export async function resolveProductParam(
  param: string,
): Promise<ProductPayload> {
  const direct = await getProduct(param);
  if (direct.product) return direct;

  const match = param.match(/^(.+)-(\d+)$/);
  if (match) {
    const byId = await getProduct(Number(match[2]));
    if (byId.product) return byId;
  }

  return { product: undefined as never, related: [] };
}

/** GET /products/categories — [{id, name, slug}] (raw `data` envelope). */
export async function getProductCategoryList(): Promise<
  { id: number; name: string; slug: string }[]
> {
  try {
    const json = await apiFetch<ApiEnvelope<
      { id: number; name: string; slug: string }[]
    >>("/products/categories");
    return unwrap(json) ?? [];
  } catch {
    return [];
  }
}

export function getProductsByCategory(
  categorySlugOrId: string | number,
  params?: { type?: string; page?: number; per_page?: number },
): Promise<ProductsPayload> {
  const search = qs({
    type: params?.type,
    page: params?.page,
    per_page: params?.per_page,
  });
  return getEnvelope<ProductsPayload>(
    `/products/categories/products/${categorySlugOrId}${search}`,
    {
      filters: {
        type: params?.type ?? "",
        q: "",
        sort: "",
        category: String(categorySlugOrId),
        per_page: 12,
      },
      products: [],
      pagination: { current_page: 1, per_page: 12, total: 0, last_page: 1 },
    },
  );
}

// ---------- Treatments ----------

export function getTreatmentCategories(): Promise<
  { id: number; name: string; slug: string }[]
> {
  return getEnvelope<{ id: number; name: string; slug: string }[]>(
    "/storefront/treatment-categories",
    [],
  );
}

export async function getTreatments(params?: {
  type?: string;
  sort?: string;
  category?: string;
  page?: string | number;
  per_page?: string | number;
}): Promise<TreatmentsPayload> {
  const category =
    params?.category ||
    (params?.type ? CATEGORY_SLUGS[params.type] ?? params.type : undefined);

  const search = qs({
    category,
    sort: params?.sort,
    page: params?.page,
    per_page: params?.per_page,
  });

  return getEnvelope<TreatmentsPayload>(`/storefront/treatments${search}`, {
    filters: { category: category ?? "", per_page: 12 },
    treatments: [],
    pagination: { current_page: 1, per_page: 12, total: 0, last_page: 1 },
  });
}

// ---------- Blogs ----------

export function getBlogs(params?: {
  category?: string;
  page?: string | number;
  per_page?: string | number;
}): Promise<BlogsPayload> {
  const search = qs({
    cat: params?.category,
    page: params?.page,
    per_page: params?.per_page,
  });

  return getEnvelope<BlogsPayload>(`/storefront/blogs${search}`, {
    categories: [],
    active_category: "all",
    posts: [],
    pagination: { current_page: 1, per_page: 12, total: 0, last_page: 1 },
  });
}

export async function getBlogPosts(params: {
  type?: string;
  sort?: string;
  page?: number;
  per_page?: number;
}): Promise<{
  posts: BlogPost[];
  categories: { id: number; name: string; slug: string }[];
  total: number;
  page: number;
  per_page: number;
  last_page: number;
}> {
  const search = qs({
    cat: params.type
      ? CATEGORY_SLUGS[params.type] ?? params.type
      : undefined,
    sort: params.sort,
    page: params.page,
    per_page: params.per_page,
  });

  const json = await apiFetch<ApiEnvelope<BlogsPayload>>(
    `/storefront/blogs${search}`,
  );
  const payload = unwrap<Partial<BlogsPayload>>(json) ?? {};
  const pagination: Pagination = payload.pagination ?? {
    current_page: params.page ?? 1,
    per_page: params.per_page ?? 12,
    total: 0,
    last_page: 1,
  };

  return {
    posts: payload.posts ?? [],
    categories: payload.categories ?? [],
    total: pagination.total ?? 0,
    page: pagination.current_page ?? params.page ?? 1,
    per_page: pagination.per_page ?? params.per_page ?? 12,
    last_page: pagination.last_page ?? 1,
  };
}

export function getBlog(slug: string): Promise<BlogPayload> {
  return getEnvelope<BlogPayload>(`/storefront/blogs/${slug}`, {
    post: undefined as never,
    latest: [],
  });
}
