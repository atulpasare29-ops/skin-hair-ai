import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
import { ProductsToolbar } from "@/components/products-toolbar";
import { PaginationNav } from "@/components/pagination-nav";
import { cn } from "@/lib/utils";
import HeroSection from "@/components/product/HeroSection";
import {
  Sparkles,
  ArrowRight,
  Lock,
  UserCheck,
  Truck,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Products",
  description:
    "Shop dermatologist-recommended skin, hair and weight management products.",
};

const TYPES = [
  { value: "", label: "All" },
  { value: "skin", label: "Skin Care" },
  { value: "hair", label: "Hair Care" },
  { value: "weight", label: "Weight" },
];

type SearchParams = Promise<{
  type?: string;
  q?: string;
  sort?: string;
  page?: string;
}>;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const type = typeof sp.type === "string" ? sp.type : "";
  const q = typeof sp.q === "string" ? sp.q : "";
  const sort = typeof sp.sort === "string" ? sp.sort : "popularity";
  const page = typeof sp.page === "string" ? sp.page : "1";

  const data = await getProducts({ type, q, sort, page });

  const buildUrl = (updates: Record<string, string>) => {
    const next = new URLSearchParams();
    if (type && type !== updates.type) next.set("type", type);
    if (q && updates.q === undefined) next.set("q", q);
    if (sort && updates.sort === undefined) next.set("sort", sort);
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
    }
    return `/products?${next.toString()}`;
  };

  return (
    // Removed max-w-6xl and mx-auto from here so the hero can stretch full width
    <div className="w-full flex flex-col">
      {/* 1. Full Width Hero Section */}
      <HeroSection />

      {/* 2. Constrained Content Container */}
      <div className="mx-auto max-w-6xl w-full px-4 md:px-8 mt-8 py-4">
        <ProductsToolbar />

        <div className="mb-6 flex flex-wrap gap-2 py-2">
          {TYPES.map((t) => {
            const active = type === t.value;
            return (
              <Link
                key={t.value}
                href={buildUrl({ type: t.value, page: "" })}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {t.label}
              </Link>
            );
          })}
        </div>

        {q && (
          <p className="mb-6 text-sm text-muted-foreground">
            {data.products.length} result{q.length === 1 ? "" : "s"} for &ldquo;
            {q}&rdquo;
          </p>
        )}

        {data.products.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <p className="text-muted-foreground">No products found.</p>
            <Link
              href="/products"
              className="text-sm font-semibold text-primary"
            >
              Clear filters
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <PaginationNav
          pagination={data.pagination}
          buildHref={(p) => buildUrl({ page: String(p) })}
        />
        {/* 1. CTA Banner */}
        <div className="mt-12 bg-[#FFF8F3] border border-orange-100/60 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">
              Not sure which products are right for you?
            </h2>
            <p className="text-gray-600 text-sm md:text-base">
              Get personalised recommendations by consulting with Dr.
              Richa&apos;s Unique Clinic.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <Button
              asChild
              className="bg-[#D97706] hover:bg-[#B45309] text-white rounded-lg px-6"
            >
              <Link href="/ai-analyzer">
                <Sparkles className="w-4 h-4 mr-2" />
                Start AI Analysis
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
            <Button
              asChild
              className="bg-[#2F4F4F] hover:bg-[#1F3F3F] text-white rounded-lg px-6"
            >
              <Link href="/book-consultation">
                Book Consultation
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>

        {/* 2. Trust Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {[
            {
              icon: Lock,
              title: "Secure Shopping",
              desc: "100% safe and genuine products",
            },
            {
              icon: UserCheck,
              title: "Personalized Recommendation",
              desc: "Guided by your profile",
            },
            {
              icon: Truck,
              title: "Fast Shipping",
              desc: "Quick & reliable delivery",
            },
          ].map((badge, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm"
            >
              <div className="bg-[#FFF1E6] p-3 rounded-lg flex-shrink-0">
                <badge.icon className="w-5 h-5 text-[#D97706]" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-sm md:text-base">
                  {badge.title}
                </h4>
                <p className="text-xs md:text-sm text-gray-500">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 3. FAQ Section (Native HTML Accordion - No Client JS Needed) */}
        <div className="mt-16 mb-20">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Frequently Asked Questions
          </h2>
          <p className="text-gray-600 mb-6 text-sm md:text-base">
            Find quick answers to common questions.
          </p>

          <div className="space-y-3">
            {[
              {
                q: "How does product delivery work?",
                a: "We offer doorstep delivery with order confirmation and tracking updates.",
              },
              {
                q: "Are products and treatments refundable or returnable?",
                a: "Due to hygiene and personalization standards, purchases are generally non-returnable and non-refundable.",
              },
              // Add more FAQs here if needed
            ].map((faq, idx) => (
              <details
                key={idx}
                className="group bg-white rounded-xl border border-gray-200 [&_summary::-webkit-details-marker]:hidden"
              >
                <summary className="flex items-center justify-between p-4 md:p-5 cursor-pointer font-semibold text-gray-900 text-sm md:text-base select-none">
                  {faq.q}
                  <ChevronDown className="w-5 h-5 text-gray-500 transition-transform duration-300 group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4 md:px-5 md:pb-5 text-gray-600 text-sm md:text-base border-t border-gray-100 pt-3">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>

        {/* ================= END NEW CONTENT ================= */}
      </div>
    </div>
  );
}
