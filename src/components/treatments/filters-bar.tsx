"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FILTERS = [
  { key: "all", label: "All", value: "" },
  { key: "skin", label: "Skin Care", value: "skin" },
  { key: "laser", label: "Laser", value: "laser" },
  { key: "hair", label: "Hair Care", value: "hair" },
  { key: "weight", label: "Weight Loss", value: "weight" },
];

const SORTS = [
  { label: "Latest", value: "latest" },
  { label: "Popular", value: "popular" },
  { label: "Price: Low", value: "price_asc" },
  { label: "Price: High", value: "price_desc" },
];

export function FiltersBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeType = searchParams.get("type") ?? "";
  const activeSort = searchParams.get("sort") ?? "latest";

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    // reset page whenever we change filters/sort
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <section className="border-y bg-card">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-foreground sm:text-2xl">
              Treatment Reels &amp;{" "}
              <span className="text-primary">Health Tips</span>
            </h2>
            <p className="text-xs text-muted-foreground">
              Skin · Laser · Hair · Weight Loss
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-semibold text-muted-foreground sm:inline">
              Sort By:
            </span>
            <Select
              value={activeSort}
              onValueChange={(v) => setParam("sort", v)}
            >
              <SelectTrigger className="h-9 w-[130px] rounded-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = activeType === f.value;
            return (
              <button
                key={f.key}
                onClick={() => setParam("type", f.value)}
                className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                  active
                    ? "bg-primary text-white shadow"
                    : "bg-secondary text-foreground hover:bg-secondary/70"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
