"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

const faces = [
  "/images/before_acne.png",
  "/images/before_acne.png",
  "/images/before_acne.png",
];

export function ReportFaceCarousel({
  score = 65,
  confidence = 98,
}: {
  score?: number;
  confidence?: number;
}) {
  const [i, setI] = useState(0);
  const prev = () => setI((v) => (v - 1 + faces.length) % faces.length);
  const next = () => setI((v) => (v + 1) % faces.length);

  return (
    <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
      <Image
        key={faces[i]}
        src={faces[i]}
        alt={`Face ${i + 1}`}
        fill
        sizes="(min-width: 1024px) 260px, 100vw"
        className="object-cover animate-[fadeIn_400ms_ease-out]"
      />

      {/* Left arrow */}
      <button
        onClick={prev}
        aria-label="Previous"
        className="absolute left-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow hover:bg-white"
      >
        <ChevronLeftIcon className="size-4" />
      </button>
      <button
        onClick={next}
        aria-label="Next"
        className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-foreground shadow hover:bg-white"
      >
        <ChevronRightIcon className="size-4" />
      </button>

      {/* Score badge overlay */}
      <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-white px-3 py-1.5 shadow">
        <div className="relative flex size-9 items-center justify-center rounded-full bg-primary/10">
          <span className="text-xs font-extrabold text-primary">{score}</span>
        </div>
        <div className="text-left leading-tight">
          <p className="text-[10px] font-bold text-foreground">Overall Score</p>
          <p className="text-[9px] text-muted-foreground">
            {confidence}% Confidence
          </p>
        </div>
      </div>

      {/* Dots */}
      <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 translate-y-8 gap-1.5">
        {faces.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setI(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`size-1.5 rounded-full transition ${
              i === idx ? "bg-primary w-4" : "bg-neutral-300"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
