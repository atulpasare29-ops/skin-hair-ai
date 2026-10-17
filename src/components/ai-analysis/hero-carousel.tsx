"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import Image from "next/image";

type HeroCarouselProps = {
  images: string[];
  alt?: string;
};

export function HeroCarousel({
  images,
  alt = "AI Skin & Hair Analyzer",
}: HeroCarouselProps) {
  const [index, setIndex] = useState(0);

  const prev = () => setIndex((i) => (i - 1 + images.length) % images.length);
  const next = () => setIndex((i) => (i + 1) % images.length);

  return (
    <div className="relative aspect-[5/4] w-full overflow-hidden rounded-3xl bg-gradient-to-br from-cream to-orange2/20">
      <button
        onClick={prev}
        className="absolute left-2 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full bg-white/90 text-primary shadow hover:bg-white transition"
        aria-label="Previous slide"
      >
        <ChevronLeftIcon className="size-4" />
      </button>
      <button
        onClick={next}
        className="absolute right-2 top-1/2 -translate-y-1/2 flex size-9 items-center justify-center rounded-full bg-white/90 text-primary shadow hover:bg-white transition"
        aria-label="Next slide"
      >
        <ChevronRightIcon className="size-4" />
      </button>

      <Image
        src={images[index]}
        alt={alt}
        width={800}
        height={600}
        priority
        quality={100}
        className="object-cover w-full h-full"
      />
    </div>
  );
}
