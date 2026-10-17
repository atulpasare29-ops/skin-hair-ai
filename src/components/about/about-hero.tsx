import Image from "next/image";
import Link from "next/link";
import { AwardIcon, CalendarIcon, UsersIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AboutHero() {
  const stats = [
    { icon: AwardIcon, value: "30", label: "National Awards" },
    { icon: AwardIcon, value: "9", label: "International Awards" },
    { icon: CalendarIcon, value: "100+", label: "Trainings" },
    { icon: UsersIcon, value: "1,00,000+", label: "Patients" },
  ];

  return (
    <section className="relative overflow-hidden border-b">
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src="/images/about_us_hero_section.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-20 lg:py-24">
        <div className="max-w-2xl rounded-3xl bg-black/30 p-6 backdrop-blur-sm sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
            <SparklesIcon className="size-3.5" />
            Home / About Us
          </span>

          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
            About <span className="text-primary">Dr. Richa Unique Clinic</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm text-white/90 sm:text-base">
            Dr. Richa&apos;s Unique Clinic is a leading name in cosmetology,
            trichology, and weight management — dedicated to transforming lives
            through expert care, advanced treatments &amp; technology. With
            years of experience and continuous learning, we prioritize not just
            your appearance, but your overall well-being. Dr. Richa&apos;s
            Unique Clinic has earned a loyal client base of over 1,00,000+
            satisfied patients.
          </p>

          {/* Stat chips */}
          <div className="mt-6 flex flex-wrap gap-3">
            {stats.map((s) => (
              <span
                key={s.label}
                className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur"
              >
                <s.icon className="size-3.5" />
                <span className="font-bold">{s.value}</span>
                <span className="text-white/80">{s.label}</span>
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild className="rounded-full bg-olive hover:bg-olive/90">
              <Link href="/book-consultation">Book Consultation</Link>
            </Button>
            <Button
              asChild
              className="rounded-full bg-primary text-white hover:bg-primary/90"
            >
              <Link href="/contact">Contact</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
