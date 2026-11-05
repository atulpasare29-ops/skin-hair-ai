"use client";

import { useRef } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

type MaskSlide = {
  key: string;
  label: string;
  url: string;
  /** Health score (higher = healthier) derived from ui_scores / scores. */
  score?: number;
};

/** `skin_type_t_zone` → `Skin Type · T Zone`, `dark_circle` → `Dark Circle`. */
function prettify(key: string): string {
  if (key === "resize_image") return "Captured Photo";
  if (key.startsWith("skin_type_")) {
    const region = key.slice("skin_type_".length).replace(/_/g, " ");
    return `Skin Type · ${region.toUpperCase()}`;
  }
  const base = key.replace(/_/g, " ").trim();
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function clamp(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function ReportMaskCarousel({
  masks,
  scores,
  uiScores,
}: {
  masks?: Record<string, string[]>;
  scores?: Record<string, number>;
  uiScores?: Record<string, number>;
}) {
  const scroller = useRef<HTMLDivElement>(null);

  const slides: MaskSlide[] = [];
  for (const [key, urls] of Object.entries(masks ?? {})) {
    if (key === "resize_image" || !Array.isArray(urls) || urls.length === 0) {
      continue;
    }
    const ui =
      uiScores?.[key] ??
      (scores?.[key] != null ? 100 - (scores[key] as number) : undefined);
    const score = ui != null ? clamp(ui) : undefined;
    const label = prettify(key);

    for (const url of urls) {
      if (typeof url !== "string" || !url) continue;
      slides.push({ key, label, url, score });
    }
  }

  if (slides.length === 0) return null;

  const scroll = (dir: "left" | "right") => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -260 : 260, behavior: "smooth" });
  };

  return (
    <section className="mt-6 rounded-2xl border bg-background p-4 sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-sm font-extrabold text-foreground">
            🎯 AI Face Maps
          </p>
          <p className="text-[11px] text-muted-foreground">
            The overlay the AI used for each concern — darker areas need more
            attention. Higher score = healthier.
          </p>
        </div>
        {slides.length > 1 && (
          <div className="hidden gap-2 sm:flex">
            <button
              onClick={() => scroll("left")}
              className="flex size-8 items-center justify-center rounded-full border bg-background hover:bg-secondary"
              aria-label="Previous"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              onClick={() => scroll("right")}
              className="flex size-8 items-center justify-center rounded-full border bg-background hover:bg-secondary"
              aria-label="Next"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={scroller}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div
            key={`${slide.key}-${i}`}
            className="w-[230px] shrink-0 snap-start overflow-hidden rounded-2xl border bg-card"
          >
            <div className="relative aspect-[3/4] bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.url}
                alt={`${slide.label} overlay`}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
                {slide.label}
              </span>
              {slide.score != null && (
                <span className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-white/90 text-[11px] font-extrabold text-foreground shadow">
                  {slide.score}
                </span>
              )}
            </div>
            <div className="p-3">
              <p className="text-xs font-bold text-foreground">
                {slide.label}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {slide.score != null
                  ? `Score ${slide.score}/100 — higher is healthier`
                  : "Detected by the AI analysis"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
