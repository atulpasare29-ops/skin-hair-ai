import Image from "next/image";
import Link from "next/link";
import { SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BlogHero() {
  return (
    <section className="relative overflow-hidden border-b">
      {/* Background */}
      <div className="absolute inset-0">
        <Image
          src="/blog/hero.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/40" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16 lg:py-20">
        <nav className="mb-4 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <span className="mx-1.5">/</span>
          <span className="font-semibold text-foreground">Blog</span>
        </nav>

        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Treatments, Tips &amp; <span className="text-primary">Advice</span>
          </h1>

          <div className="mt-5 space-y-3 text-sm text-muted-foreground sm:text-base">
            <p>
              Browse articles to understand the technology behind skin, hair,
              laser, and obesity treatments. Learn what your concern might be,
              explore suitable solutions, and understand how and why they work
              by{" "}
              <span className="font-semibold text-foreground">
                Dr. Richa&apos;s Unique Clinic.
              </span>
            </p>
            <p>
              Stay up to date with the latest advancements in technology and
              treatments through our transparent, information-driven approach.
            </p>
            <p>
              Discover preventive tips for various conditions through articles,
              blogs, and stories.
            </p>
          </div>

          <Button
            asChild
            className="mt-6 rounded-full bg-olive px-6 hover:bg-olive/90"
          >
            <Link href="#blog-grid">
              <SparklesIcon />
              Subscribe for Updates
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
