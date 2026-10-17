import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const bullets = [
  "Skin Treatments",
  "Hair Treatments",
  "Weight-loss Treatments",
  "Doctor Backed Reels & Tips",
];

export function TreatmentsHero() {
  return (
    <section className="relative overflow-hidden border-b">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src="/images/leaser_treatmentimg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16 lg:py-20">
        <nav className="mb-4 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-semibold text-foreground">Treatments</span>
        </nav>

        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Treatments &amp; <span className="text-primary">Health Tips</span>
          </h1>

          <p className="mt-4 max-w-lg text-sm text-muted-foreground sm:text-base">
            Informational videos, reels and advice from{" "}
            <span className="font-semibold text-primary">
              Dr. Richa&apos;s Unique Clinic.
            </span>
            <br />
            Watch reels to learn about treatments, understand what to expect,
            and get quick, practical tips. Use the tabs below to filter topics
            of your interest and subscribe for the latest updates.
          </p>

          <ul className="mt-6 space-y-2">
            {bullets.map((b) => (
              <li
                key={b}
                className="flex items-center gap-2 text-sm text-foreground"
              >
                <span className="inline-block size-1.5 rounded-full bg-primary" />
                {b}
              </li>
            ))}
          </ul>

          <Button
            asChild
            className="mt-6 rounded-full bg-olive px-6 hover:bg-olive/90"
          >
            <Link href="#treatments-grid">
              <SparklesIcon />
              Subscribe for Updates
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
