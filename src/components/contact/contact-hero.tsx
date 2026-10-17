import Image from "next/image";
import Link from "next/link";
import { BadgeCheckIcon, PhoneIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const bullets = [
  "Doctor-guided consultation",
  "Advanced treatment solutions",
  "Safe & trusted care",
  "Friendly expert guidance",
  "Customized treatment plans",
  "Trusted clinic support",
];

export function ContactHero() {
  return (
    <section className="relative overflow-hidden border-b">
      <div className="absolute inset-0 bg-gradient-to-br from-orange2/25 via-background to-cream" />
      <div className="absolute -right-24 -top-24 size-72 rounded-full bg-orange2/20 blur-3xl" />
      <div className="absolute -bottom-32 -left-16 size-72 rounded-full bg-olive/15 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16 lg:py-20">
        <nav className="mb-4 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-semibold text-foreground">Contact</span>
        </nav>

        <div className="grid items-center gap-10 lg:grid-cols-2">
          {/* Left */}
          <div className="flex flex-col gap-5">
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Expert Care Starts with A{" "}
              <span className="text-primary">Conversation</span>
            </h1>
            <p className="max-w-lg text-base text-muted-foreground sm:text-lg">
              Connect with our dermatology experts and get personalized
              recommendations tailored to your needs.
            </p>

            <ul className="space-y-2.5">
              {bullets.map((b) => (
                <li
                  key={b}
                  className="flex items-center gap-2.5 text-sm text-foreground"
                >
                  <BadgeCheckIcon className="size-4 shrink-0 text-primary" />
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-2 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-primary hover:bg-primary/90"
              >
                <Link href="#get-in-touch">Get In Touch</Link>
              </Button>
              <Button
                asChild
                size="lg"
                className="rounded-full bg-olive hover:bg-olive/90"
              >
                <Link href="/book-consultation">Book Consultation</Link>
              </Button>
            </div>
          </div>

          {/* Right */}
          <div className="relative mx-auto w-full max-w-lg">
            <div className="relative aspect-[5/4] w-full overflow-hidden rounded-3xl bg-gradient-to-br from-cream to-orange2/20">
              <Image
                src="/contact/hero.png"
                alt="Contact Dr. Richa's Unique Clinic"
                fill
                priority
                sizes="(min-width: 1024px) 520px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
