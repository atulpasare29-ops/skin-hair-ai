"use client";

import { useRef } from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const categories = [
  "Cosmetology",
  "Skin",
  "Laser",
  "Trichology",
  "Hair",
  "Weight Management",
];

const services = [
  { title: "Dark Circles", image: "/services/dark-circles.jpg" },
  { title: "Hair Transplant", image: "/services/hair-transplant.jpg" },
  { title: "Skin", image: "/services/skin.jpg" },
  { title: "Hair", image: "/services/hair.jpg" },
  { title: "Laser", image: "/services/laser.jpg" },
  { title: "Weightloss", image: "/services/weightloss.jpg" },
];

export function WhatWeOfferCarousel() {
  const scroller = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -320 : 320, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        {/* LEFT: What We Offer */}
        <div className="min-w-0">
          <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
            What We Offer
          </h2>
          <p className="mt-3 text-sm text-muted-foreground">
            At Dr. Richa&apos;s Unique Clinic, we offer 100+ advanced treatments
            in skin, hair, laser, weight management, and clinical aesthetics
            designed to help you look and feel your best. Whether you have a
            skin, hair, body, or aesthetic concern, we provide personalized
            treatments tailored to your unique needs and goals. Backed by 26+
            years of expertise and advanced FDA &amp; CE-approved technologies,
            our clinic combines medical excellence with modern aesthetic care to
            deliver safe, effective, and long-lasting results.
          </p>

          {/* Chips */}
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((c) => (
              <span
                key={c}
                className="rounded-full border bg-secondary px-3 py-1 text-xs font-semibold text-foreground"
              >
                {c}
              </span>
            ))}
          </div>

          {/* Services carousel */}
          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-foreground">
                Our Services
              </h3>
              <div className="hidden gap-2 sm:flex">
                <button
                  onClick={() => scroll("left")}
                  aria-label="Previous"
                  className="flex size-8 items-center justify-center rounded-full border bg-background hover:bg-secondary"
                >
                  <ChevronLeftIcon className="size-4" />
                </button>
                <button
                  onClick={() => scroll("right")}
                  aria-label="Next"
                  className="flex size-8 items-center justify-center rounded-full border bg-background hover:bg-secondary"
                >
                  <ChevronRightIcon className="size-4" />
                </button>
              </div>
            </div>

            <div
              ref={scroller}
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {services.map((s, i) => (
                <Card
                  key={s.title}
                  className="w-[200px] shrink-0 snap-start overflow-hidden rounded-2xl border"
                >
                  <div className="relative aspect-[4/3] w-full bg-muted">
                    <Image
                      src={`https://drrichaaiclinic.com/public/storage/website/Skin${i + 1}.jpeg`}
                      alt={s.title}
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                  </div>
                  <CardContent className="p-3 text-center">
                    <p className="text-xs font-bold uppercase tracking-wide text-foreground">
                      {s.title}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            Unrivaled consultations and personalized treatments, powered by
            advanced FDA &amp; CE-approved technology — because at Dr.
            Richa&apos;s Unique Clinic, you&apos;re never just another case.
          </p>
        </div>

        {/* RIGHT: Doctor card */}
        <div className="min-w-0">
          <DoctorCard />
        </div>
      </div>
    </section>
  );
}

/* ---------------- Doctor card ---------------- */

function DoctorCard() {
  const badges = ["Legacy of 26+ Years", "12+ International Trainings"];

  const awards = [
    "National Global Excellence Award 2016",
    "International Millennium Award 2012",
    "International Achiever Award 2015",
    "Bharat Gaurav Pursakar 2018",
  ];

  return (
    <Card className="h-fit rounded-2xl border p-5">
      <div className="flex gap-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted sm:size-24">
          <Image
            src="/images/richa_photo.jpeg"
            alt="Dr. Richa Rajkumar Jain"
            fill
            sizes="96px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-extrabold text-foreground">
            Dr. Richa Rajkumar Jain
          </h3>
          <p className="text-sm font-semibold text-muted-foreground">
            Managing Director
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {badges.map((b) => (
              <span
                key={b}
                className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold text-foreground"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        <span className="font-bold text-foreground">Dr. Richa R. Jain</span> is
        a renowned expert in cosmetology and trichology, dedicated to
        transforming lives through advanced skin, hair, laser, weight loss &amp;
        aesthetic treatments. Her excellence is reflected in 30+ national and 9
        international awards, celebrating a legacy of trust, innovation, and
        transformative care.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {awards.map((a) => (
          <span
            key={a}
            className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary"
          >
            {a}
          </span>
        ))}
      </div>

      <p className="mt-4 text-xs italic text-muted-foreground">
        At the heart of Dr. Richa Jain&apos;s journey lies a commitment to one
        promise: results.
      </p>
    </Card>
  );
}
