"use client";

import { useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

export function ProductImageCarousel({
  images,
  name,
}: {
  images: string[];
  name: string;
}) {
  const [index, setIndex] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);

  const hasImages = images.length > 0;
  const multiple = images.length > 1;

  const goTo = (i: number) => setIndex(i);
  const prev = () => setIndex((v) => (v - 1 + images.length) % images.length);
  const next = () => setIndex((v) => (v + 1) % images.length);

  const scroll = (dir: "left" | "right") => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -180 : 180, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <div className="relative aspect-square overflow-hidden rounded-2xl border bg-cream">
        {hasImages ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={images[index]}
            alt={name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-orange2/30 to-primary/20 text-6xl font-extrabold text-primary">
            {name.charAt(0)}
          </div>
        )}

        {multiple && (
          <>
            <button
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow transition hover:bg-white"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              onClick={next}
              aria-label="Next image"
              className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow transition hover:bg-white"
            >
              <ChevronRightIcon className="size-4" />
            </button>

            <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {/* Image carousel below the main image */}
      {multiple && (
        <div className="flex items-center gap-2">
          <button
            onClick={() => scroll("left")}
            aria-label="Scroll images left"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-background transition hover:bg-secondary"
          >
            <ChevronLeftIcon className="size-4" />
          </button>

          <div
            ref={scroller}
            className="flex min-w-0 flex-1 gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((img, i) => (
              <button
                key={`${img}-${i}`}
                onClick={() => goTo(i)}
                aria-label={`View image ${i + 1}`}
                className={`shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  i === index
                    ? "border-primary"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={`${name} view ${i + 1}`}
                  className="h-20 w-20 object-cover"
                />
              </button>
            ))}
          </div>

          <button
            onClick={() => scroll("right")}
            aria-label="Scroll images right"
            className="flex size-8 shrink-0 items-center justify-center rounded-full border bg-background transition hover:bg-secondary"
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
