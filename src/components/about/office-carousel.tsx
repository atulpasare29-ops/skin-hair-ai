"use client";

import Image from "next/image";
import { SectionHeading } from "@/components/section-heading";

const offices = [
  "/about/office-1.jpg",
  "/about/office-2.jpg",
  "/about/office-3.jpg",
  "/about/office-4.jpg",
];

export function OfficeCarousel() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <SectionHeading
        title="Our Office"
        subtitle="A glimpse of our ambiance and clinical facilities."
        align="left"
        size="md"
      />

      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {offices.map((src, i) => (
          <div
            key={src}
            className="relative aspect-[4/3] min-w-[280px] flex-1 snap-start overflow-hidden rounded-2xl border sm:min-w-[320px]"
          >
            <Image
              src={`https://drrichaaiclinic.com/public/storage/website/office${i + 1}img.jpg`}
              alt={`https://drrichaaiclinic.com/public/storage/website/office${i + 1}img.jpg`}
              fill
              sizes="(min-width: 1024px) 360px, 280px"
              className="object-cover transition-transform duration-300 hover:scale-105"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
