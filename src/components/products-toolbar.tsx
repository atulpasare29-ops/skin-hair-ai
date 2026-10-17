"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Loader2, SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getProducts } from "@/lib/api";
import { productHref } from "@/lib/links";
import type { Product } from "@/lib/types";
import { Price } from "@/components/price";

const MIN_QUERY = 2;
const SUGGESTION_LIMIT = 6;
const DEBOUNCE_MS = 300;

type SuggestStatus = "idle" | "loading" | "done";

export function ProductsToolbar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [status, setStatus] = useState<SuggestStatus>("idle");
  const [open, setOpen] = useState(false);
  const requestIdRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced product suggestions for the current input.
  useEffect(() => {
    const term = q.trim();
    if (term.length < MIN_QUERY) return;
    const requestId = ++requestIdRef.current;
    const timer = setTimeout(async () => {
      setStatus("loading");
      const data = await getProducts({ q: term, per_page: SUGGESTION_LIMIT });
      if (requestId !== requestIdRef.current) return; // stale response
      setSuggestions(data.products);
      setStatus("done");
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [q]);

  // Close the dropdown on any click outside the search box.
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const buildUrl = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    return `${pathname}?${next.toString()}`;
  };

  const submitSearch = (term: string) => {
    setOpen(false);
    router.replace(buildUrl({ q: term, page: null }));
  };

  const handleQueryChange = (value: string) => {
    setQ(value);
    setOpen(true);
    if (value.trim().length < MIN_QUERY) {
      requestIdRef.current += 1; // invalidate any in-flight request
      setSuggestions([]);
      setStatus("idle");
    }
  };

  const term = q.trim();
  const showDropdown = open && term.length >= MIN_QUERY;
  const busy = status !== "done";

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <form
        className="flex flex-1 items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch(q);
        }}
      >
        <div ref={containerRef} className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => handleQueryChange(e.target.value)}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
            }}
            placeholder="Search products…"
            className="rounded-full pl-9 pr-9"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
          />
          {showDropdown && busy && (
            <Loader2 className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
          )}

          {showDropdown && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-xl">
              {busy ? (
                <p className="px-4 py-3 text-sm text-muted-foreground">
                  Searching…
                </p>
              ) : suggestions.length === 0 ? (
                <p className="px-4 py-3 text-sm text-muted-foreground">
                  No products found.
                </p>
              ) : (
                <ul className="max-h-80 overflow-y-auto py-1">
                  {suggestions.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={productHref(p)}
                        onClick={() => setOpen(false)}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-accent"
                      >
                        <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#faf9f6]">
                          {p.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={p.image}
                              alt=""
                              loading="lazy"
                              className="size-full object-cover"
                            />
                          ) : (
                            <span className="text-lg font-bold text-primary">
                              {p.name.charAt(0)}
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-foreground">
                            {p.name}
                          </span>
                        </span>
                        <Price product={p} className="shrink-0 text-sm" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()} // keep input focus
                onClick={() => submitSearch(q)}
                className="block w-full border-t px-4 py-2.5 text-left text-sm font-semibold text-primary transition-colors hover:bg-accent"
              >
                See all results for &ldquo;{term}&rdquo;
              </button>
            </div>
          )}
        </div>
        <button type="submit" className="hidden">
          Search
        </button>
      </form>
      <Select
        value={searchParams.get("sort") ?? "popularity"}
        onValueChange={(value) => router.replace(buildUrl({ sort: value }))}
      >
        <SelectTrigger className="w-full sm:w-[190px]">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="popularity">Popularity</SelectItem>
          <SelectItem value="newest">Newest</SelectItem>
          <SelectItem value="price_low">Price: Low to High</SelectItem>
          <SelectItem value="price_high">Price: High to Low</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
