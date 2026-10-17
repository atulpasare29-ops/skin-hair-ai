import Image from "next/image";
import Link from "next/link";
import { CalendarIcon, PlayCircleIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export type Treatment = {
  id: string | number;
  title: string;
  slug?: string;
  excerpt?: string;
  cover_image?: string | null;
  price?: number | null;
  published_at?: string | null;
  has_video?: boolean;
  category?: { name?: string | null; slug?: string | null } | null;
};

export function TreatmentCard({ treatment }: { treatment: Treatment }) {
  const href = treatment.slug
    ? `/treatments/${treatment.slug}`
    : `/treatments/${treatment.id}`;

  const date = treatment.published_at
    ? new Date(treatment.published_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  const bookParams = new URLSearchParams({
    treatment_id: String(treatment.id),
    treatment_name: treatment.title,
    book: "1",
  });
  if (treatment.price != null) {
    bookParams.set("treatment_price", String(treatment.price));
  }
  const categoryLabel =
    treatment.category?.slug || treatment.category?.name || "";
  if (categoryLabel) {
    bookParams.set("category", categoryLabel);
  }
  const bookHref = `/book-consultation?${bookParams.toString()}`;

  return (
    <Card className="group overflow-hidden rounded-2xl border p-0">
      <Link href={href} className="block">
        <div className="relative aspect-[4/3] bg-muted">
          {true ? (
            <Image
              src="/images/after_acne.png"
              alt={treatment.title}
              fill
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
              No image
            </div>
          )}
        </div>
      </Link>

      <CardContent className="p-4">
        <Link href={href}>
          <h3 className="line-clamp-2 text-sm font-extrabold text-foreground group-hover:text-primary sm:text-base">
            {treatment.title}
          </h3>
        </Link>

        {treatment.excerpt && (
          <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
            {treatment.excerpt}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-muted-foreground">
          {date && (
            <span className="inline-flex items-center gap-1">
              <CalendarIcon className="size-3" />
              {date}
            </span>
          )}

          {treatment.price != null && (
            <span className="rounded-full border border-primary/40 bg-primary/5 px-2.5 py-1 text-xs font-extrabold text-primary">
              ₹{treatment.price.toLocaleString("en-IN")}
            </span>
          )}

          <span className="ml-auto inline-flex items-center gap-1">
            <PlayCircleIcon className="size-3.5" />
            {treatment.has_video ? "Watch Video" : "Video Not Added"}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-3">
          <Link
            href={bookHref}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-orange-500 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-orange-600"
          >
            <CalendarIcon className="size-3.5" />
            Book Appointment
          </Link>
          <Link
            href={href}
            className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            Read More →
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
