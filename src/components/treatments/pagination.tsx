"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

export function Pagination({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const buildHref = (p: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (p > 1) params.set("page", String(p));
    else params.delete("page");
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const pages: (number | "…")[] = [];
  const push = (n: number | "…") => pages.push(n);

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) push(i);
  } else {
    push(1);
    if (page > 3) push("…");
    for (
      let i = Math.max(2, page - 1);
      i <= Math.min(totalPages - 1, page + 1);
      i++
    ) {
      push(i);
    }
    if (page < totalPages - 2) push("…");
    push(totalPages);
  }

  return (
    <nav
      className="mt-8 flex flex-wrap items-center justify-center gap-1"
      aria-label="Pagination"
    >
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-label="Previous"
        className={`flex size-8 items-center justify-center rounded-md border bg-background text-foreground hover:bg-secondary ${
          page <= 1 ? "pointer-events-none opacity-40" : ""
        }`}
      >
        <ChevronLeftIcon className="size-4" />
      </Link>

      {pages.map((p, i) =>
        p === "…" ? (
          <span
            key={`dots-${i}`}
            className="px-2 text-sm text-muted-foreground"
          >
            …
          </span>
        ) : (
          <Link
            key={p}
            href={buildHref(p)}
            aria-current={p === page ? "page" : undefined}
            className={`flex size-8 items-center justify-center rounded-md border text-sm font-bold ${
              p === page
                ? "border-primary bg-primary text-white"
                : "border-border bg-background text-foreground hover:bg-secondary"
            }`}
          >
            {p}
          </Link>
        ),
      )}

      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-label="Next"
        className={`flex size-8 items-center justify-center rounded-md border bg-background text-foreground hover:bg-secondary ${
          page >= totalPages ? "pointer-events-none opacity-40" : ""
        }`}
      >
        <ChevronRightIcon className="size-4" />
      </Link>
    </nav>
  );
}
