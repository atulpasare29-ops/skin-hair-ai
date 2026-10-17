export interface ProductCategoryInfo {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string | null;
  product_type: string | null;
  description: string | null;
  ingredients: string | null;
  benefits: string | null;
  how_to_use: string | null;
  routine_frequency: string | null;
  price: number | null;
  discount_price: number | null;
  selling_price: number | null;
  has_discount: boolean;
  discount_percentage: number | null;
  reward_points: number | null;
  images: string[];
  image: string | null;
  recommendations_count: number;
  is_expert_recommended: boolean;
  category: ProductCategoryInfo | null;
}

export interface Pagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
}

export interface Treatment {
  id: number;
  title: string;
  price: number | null;
  recommended_for: string | null;
  description: string | null;
  cover_image: string | null;
  video_url: string | null;
  author_name: string | null;
  is_expert_recommended: boolean;
  category: ProductCategoryInfo | null;
  conditions: { id: number; name: string }[];
}

/**
 * Treatment selected alongside a consultation appointment.
 * `price` is display-only — the backend re-reads the price from the DB
 * (via `treatment_id`) when it creates the Razorpay order, so the
 * payable total is always consultation fee + server-side treatment price.
 */
export interface BookingTreatment {
  id: number;
  name: string;
  price: number;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string | null;
  cover_image: string | null;
  author_name: string | null;
  published_at: string | null;
  category: ProductCategoryInfo | null;
}

export interface Testimonial {
  name: string;
  text: string;
  stars: number;
  image: string;
}

export interface SiteSettings {
  site: {
    name: string;
    logo: string;
    logo_alt: string;
    tagline: string;
  };
  header: {
    cta_text: string;
    cta_url: string;
    cta_path: string;
  };
  contact: {
    address: string;
    phone: string;
    email: string;
    city?: string;
    whatsapp_number: string;
    whatsapp_text: string;
    whatsapp_url: string | null;
    map_embed_url: string;
    locations: Record<string, unknown>[];
  };
  social: {
    instagram: string;
    youtube: string;
    facebook: string;
    whatsapp: string | null;
  };
}

export interface HomePayload {
  best_selling: Product[];
  testimonials: Testimonial[];
}

export interface ProductsPayload {
  filters: {
    type: string;
    q: string;
    sort: string;
    category: string;
    per_page: number;
  };
  products: Product[];
  pagination: Pagination;
}

export interface ProductPayload {
  product: Product;
  related: Product[];
}

export interface TreatmentsPayload {
  filters: { category: string; per_page: number };
  treatments: Treatment[];
  pagination: Pagination;
}

export interface BlogsPayload {
  categories: ProductCategoryInfo[];
  active_category: string;
  posts: BlogPost[];
  pagination: Pagination;
}

export interface BlogPayload {
  post: BlogPost;
  latest: BlogPost[];
}

export interface ApiEnvelope<T> {
  status?: boolean;
  ok?: boolean;
  message?: string;
  payload?: T;
  data?: T;
}