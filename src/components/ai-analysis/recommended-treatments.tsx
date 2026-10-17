import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { excerpt, formatINR } from "@/lib/format";
import type { Treatment } from "@/lib/types";
import { Button } from "@/components/ui/button";

export function RecommendedTreatments({
  treatments,
}: {
  treatments: Treatment[];
}) {
  return (
    <section className="mt-6">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-extrabold text-foreground">
          ✨ Recommended Treatments
        </h3>
        <Link
          href="/treatments"
          className="hidden text-xs font-semibold text-primary hover:underline sm:inline"
        >
          View All →
        </Link>
      </div>

      {treatments.length === 0 ? (
        <p className="rounded-2xl border border-dashed p-4 text-xs text-muted-foreground">
          No treatment recommendations available right now.
        </p>
      ) : (
        <ul className="space-y-3">
          {treatments.map((t) => (
            <li
              key={t.id}
              className="flex flex-col gap-3 rounded-2xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-foreground">{t.title}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {excerpt(t.description, 130)}
                </p>
                <p className="mt-1 text-sm font-extrabold text-foreground">
                  {t.price != null
                    ? formatINR(t.price)
                    : "Price on request"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  asChild
                  size="sm"
                  className="rounded-full bg-primary hover:bg-primary/90"
                >
                  <Link href="/book-consultation">Book Treatment</Link>
                </Button>
                <Button
                  asChild
                  size="sm"
                  variant="outline"
                  className="rounded-full border-olive text-olive hover:bg-olive/10"
                >
                  <Link href="/treatments">
                    <ArrowRightIcon className="size-3.5" />
                    View
                  </Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
