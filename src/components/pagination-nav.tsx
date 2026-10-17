import Link from "next/link";
import type { Pagination } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PaginationNav({
  pagination,
  buildHref,
}: {
  pagination: Pagination;
  buildHref: (page: number) => string;
}) {
  if (pagination.last_page <= 1) return null;

  const { current_page, last_page } = pagination;
  const pages: number[] = [];
  const start = Math.max(1, current_page - 2);
  const end = Math.min(last_page, start + 4);
  for (let p = start; p <= end; p++) pages.push(p);

  return (
    <nav className="mt-10 flex items-center justify-center gap-2">
      {current_page > 1 && (
        <Button asChild variant="outline" size="sm" className="rounded-full">
          <Link href={buildHref(current_page - 1)}>Prev</Link>
        </Button>
      )}
      {pages.map((p) => (
        <Button
          key={p}
          asChild
          size="sm"
          variant={p === current_page ? "default" : "outline"}
          className={cn("rounded-full", p === current_page && "pointer-events-none")}
        >
          <Link href={buildHref(p)}>{p}</Link>
        </Button>
      ))}
      {current_page < last_page && (
        <Button asChild variant="outline" size="sm" className="rounded-full">
          <Link href={buildHref(current_page + 1)}>Next</Link>
        </Button>
      )}
    </nav>
  );
}