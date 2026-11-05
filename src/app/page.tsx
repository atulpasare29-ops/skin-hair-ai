import Link from "next/link";
import Image from "next/image";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  MailIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
  ScanFaceIcon,
  SparklesIcon,
  StarIcon,
  UploadIcon,
  WandSparklesIcon,
} from "lucide-react";
import { getHome, getSettings, getTreatments } from "@/lib/api";
import { ProductCard } from "@/components/product-card";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { AnimatedFaceAnalysis } from "@/components/animated-face-analysis";
import { PerfectCorpSlider } from "@/components/PerfectCorpSlider";

export const dynamic = "force-dynamic";

/* ---------- Local content (swap for CMS later) ---------- */

const heroFeatures = [
  {
    icon: ScanFaceIcon,
    title: "AI Skin Analysis",
    desc: "Get detailed skin insights powered by advanced AI.",
  },
  {
    icon: WandSparklesIcon,
    title: "Hair & Scalp Care",
    desc: "Personalised solutions for stronger, healthier hair.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Weight Management",
    desc: "Expert guidance for safe & effective weight loss.",
  },
];

const heroBullets = [
  "Personalized treatment plans",
  "Safe, effective & science-backed solutions",
  "Trusted by 10,000+ happy patients",
  "Advanced technology, real results",
];

const heroMetrics = [
  { label: "Lines & Wrinkles", value: 88, side: "left" as const, top: "18%" },
  { label: "Oiliness", value: 60, side: "left" as const, top: "52%" },
  { label: "Radiance", value: 75, side: "right" as const, top: "28%" },
  { label: "Dryness", value: 70, side: "right" as const, top: "62%" },
];

const aiSteps = [
  {
    icon: UploadIcon,
    media: "/images/upload_photo.mp4",
    poster: "/images/upload_photo.png",
    title: "Upload Photos",
    desc: "Take pictures of your face or scalp to get expert analysis",
  },
  {
    icon: ScanFaceIcon,
    media: "/images/ai_analysisimg.mp4",
    poster: "/images/ai_analysisimg.png",
    title: "AI Analyzes Issues",
    desc: "Diagnose from 14+ skin & hair concerns — e.g. acne, pigmentation, dandruff, hair thinning, etc.",
  },
  {
    icon: SparklesIcon,
    media: "/images/personalised_tratement.mp4",
    poster: "/images/personalised_tratement.png",
    title: "Get Personalized Recommendations",
    desc: "Receive personalized product and treatment recommendations.",
  },
];

const VIDEO_EXT = /\.(mp4|webm|ogg|mov|m4v)$/i;

function isVideoSrc(src: string) {
  return VIDEO_EXT.test(src);
}

const whyAiFeatures = [
  {
    icon: SparklesIcon,
    title: "Instant Insights",
    desc: "Get a detailed analysis of your skin or hair within seconds — no waiting, no appointments needed.",
  },
  {
    icon: WandSparklesIcon,
    title: "Personalized recommendations",
    desc: "Receive tailored product and treatment suggestions based on your unique concerns, not generic solutions.",
  },
  {
    icon: ScanFaceIcon,
    title: "Early problem detection",
    desc: "Identify underlying skin & hair issues like pigmentation, hair thinning at an early stage.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Smarter, expert-backed decisions",
    desc: "Make informed decisions about your skin & hair, supported by AI technology and over 25 years of practical clinical experience.",
  },
];

const beforeAfter = [
  {
    title: "Acne Scars",
    before: "/images/before-after/acne_after_v2.jpg",
    after: "/images/before-after/acne_before_v2.jpg",
  },
  {
    title: "Pigmentation",
    before: "/images/before-after/pigmentation_after_v2.jpg",
    after: "/images/before-after/pigmentation_before_v2.jpg",
  },
  {
    title: "Hair Regrowth",
    before: "/images/before-after/hair_after_v2.jpg",
    after: "/images/before-after/hair_before_v2.jpg",
  },
];

/* --------------------------------------------------------- */
/* ---------- TEST DATA — remove or gate before launch ---------- */
const MOCK_TESTIMONIALS = [
  {
    name: "Priya Sharma",
    stars: 5,
    text: "The AI skin analysis was shockingly accurate — it picked up pigmentation I'd been ignoring for years. Dr. Richa's plan cleared it in 6 weeks. Highly recommend.",
  },
  {
    name: "Anjali Deshmukh",
    stars: 5,
    text: "I was skeptical about the hair analysis, but the personalized routine actually worked. My hair fall reduced drastically within 2 months. Genuinely thankful.",
  },
  {
    name: "Rahul Kulkarni",
    stars: 4,
    text: "Very professional consultation. The weight management plan was realistic, not a crash diet. Lost 8 kg in 3 months without feeling starved.",
  },
  {
    name: "Sneha Patil",
    stars: 5,
    text: "Booked online, got an instant AI report, then a follow-up from the clinic the same day. The whole experience felt premium and personalized.",
  },
  {
    name: "Vikram Joshi",
    stars: 5,
    text: "Best skin clinic in Nagpur, hands down. The before/after results on their site are real — I'm proof. Acne scars are almost gone.",
  },
];
export default async function Home() {
  const [
    { best_selling, testimonials: realTestimonials },
    settings,
    treatmentsData,
  ] = await Promise.all([
    getHome(),
    getSettings(),
    getTreatments({ per_page: 3 }),
  ]);

  // Toggle with env var so you can't ship mock by accident
  const USE_MOCK =
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PUBLIC_USE_MOCK === "1";

  const testimonials =
    realTestimonials && realTestimonials.length > 0
      ? realTestimonials
      : USE_MOCK
        ? MOCK_TESTIMONIALS
        : [];

  const whatsappUrl =
    settings.contact.whatsapp_url ?? settings.social.whatsapp ?? "#";

  return (
    <>
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute inset-0 bg-gradient-to-br from-orange2/25 via-background to-cream" />
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-orange2/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 size-72 rounded-full bg-olive/15 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:py-16 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            {/* Left: copy */}
            <div className="flex flex-col gap-5">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                AI Powered{" "}
                <span className="text-primary">Skin, Hair &amp;</span>
                <br className="hidden sm:block" /> Weight Loss Treatment
              </h1>
              <p className="max-w-lg text-base text-muted-foreground sm:text-lg">
                Advanced cosmetology solutions for skin, hair and weight
                management concerns. Get personalized treatment recommendations,
                product suggestions, and expert guidance for your unique needs.
              </p>

              {/* 3 mini feature cards */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {heroFeatures.map((f) => (
                  <div
                    key={f.title}
                    className="rounded-2xl border bg-card/80 p-4 backdrop-blur-sm"
                  >
                    <div className="mb-3 flex size-10 items-center justify-center rounded-xl bg-primary/10">
                      <f.icon className="size-5 text-primary" />
                    </div>
                    <p className="text-sm font-bold text-foreground">
                      {f.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {f.desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Bullets */}
              <ul className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2">
                {heroBullets.map((b) => (
                  <li
                    key={b}
                    className="flex items-center gap-2 text-sm text-foreground"
                  >
                    <BadgeCheckIcon className="size-4 shrink-0 text-olive" />
                    {b}
                  </li>
                ))}
              </ul>

              {/* CTAs */}
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full px-6">
                  <Link href="/ai-analyser">
                    <SparklesIcon />
                    Start AI Analysis
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full border-primary/40 px-6 text-primary hover:text-primary"
                >
                  <Link href="/book-consultation">
                    <CalendarIcon />
                    Book Consultation
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right: face analysis visual */}
            <div className="relative mx-auto w-full max-w-md">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl bg-gradient-to-br from-cream to-orange2/20">
                <AnimatedFaceAnalysis />
              </div>
            </div>
          </div>

          {/* Contact strip */}
          <div className="mt-10 grid gap-3 rounded-2xl border bg-card/70 p-4 backdrop-blur-sm sm:grid-cols-3">
            <a
              href={`tel:${settings.contact.phone ?? ""}`}
              className="flex items-center gap-3 text-sm"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                <PhoneIcon className="size-5 text-primary" />
              </span>
              <span>
                <span className="block text-xs font-bold uppercase text-muted-foreground">
                  Call Us
                </span>
                <span className="font-semibold text-foreground">
                  {settings.contact.phone ?? "+91 82277 11124"}
                </span>
              </span>
            </a>
            <a
              href={`mailto:${settings.contact.email ?? ""}`}
              className="flex items-center gap-3 text-sm"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                <MailIcon className="size-5 text-primary" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold uppercase text-muted-foreground">
                  Email Us
                </span>
                <span className="truncate font-semibold text-foreground">
                  {settings.contact.email ??
                    "dr.richauniqueclinic022@gmail.com"}
                </span>
              </span>
            </a>
            <div className="flex items-center gap-3 text-sm">
              <span className="flex size-10 items-center justify-center rounded-full bg-primary/10">
                <MapPinIcon className="size-5 text-primary" />
              </span>
              <span>
                <span className="block text-xs font-bold uppercase text-muted-foreground">
                  Visit Us
                </span>
                <span className="font-semibold text-foreground">
                  {settings.contact.city ?? "Nagpur, Maharashtra, India"}
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= HOW AI WORKS ================= */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading
          title="Scan Your Skin & Hair with AI"
          subtitle="Get an expert analysis from the comfort of your home & get personalized products /treatment and personalized offers."
          size="md"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {aiSteps.map((s) => (
            <div
              key={s.title}
              className="overflow-hidden rounded-2xl border bg-card"
            >
              <div className="relative aspect-[4/3] w-full bg-muted">
                {isVideoSrc(s.media) ? (
                  <video
                    src={s.media}
                    poster={s.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Image
                    src={s.media}
                    alt={s.title}
                    fill
                    sizes="(min-width: 1024px) 380px, 100vw"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="p-5 text-center">
                <h3 className="text-base font-extrabold text-foreground">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-olive px-8 hover:bg-olive/90"
          >
            <Link href="/ai-analyser">Start AI Analysis</Link>
          </Button>
        </div>
      </section>

      {/* ================= WHY AI ================= */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <div className="rounded-3xl border bg-card p-6 sm:p-10">
          <SectionHeading
            title="Why Get an AI Analysis?"
            subtitle="Get a quick, expert-backed overview of your skin & hair concerns with clear next steps."
            size="md"
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {whyAiFeatures.map((f) => (
              <div
                key={f.title}
                className="flex gap-4 rounded-2xl border bg-background p-5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <f.icon className="size-5 text-primary" />
                </span>
                <div>
                  <p className="font-bold text-foreground">{f.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-3 rounded-2xl bg-gradient-to-r from-orange2 to-primary p-4 sm:grid-cols-3">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-olive hover:bg-olive/90"
            >
              <Link href="/ai-analyser">Start AI Analysis</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="rounded-full"
            >
              <Link href="/about">Talk to Our Experts</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="rounded-full bg-white text-primary hover:bg-white/90"
            >
              <Link href="/book-consultation">Book Consultation</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ================= BEFORE / AFTER ================= */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <SectionHeading title="Before & After Results" size="md" />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {beforeAfter.map((item) => (
            <div
              key={item.title}
              className="overflow-hidden rounded-2xl border bg-card"
            >
              <div className="relative grid grid-cols-2">
                <div className="relative aspect-square">
                  <Image
                    src={item.before}
                    alt={`${item.title} before`}
                    fill
                    sizes="(min-width: 1024px) 200px, 50vw"
                    className="object-cover"
                  />
                </div>
                <div className="relative aspect-square border-l">
                  <Image
                    src={item.after}
                    alt={`${item.title} after`}
                    fill
                    sizes="(min-width: 1024px) 200px, 50vw"
                    className="object-cover"
                  />
                </div>
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white/90 px-2 py-1 text-[10px] font-bold text-foreground shadow">
                  ⟷
                </span>
              </div>
              <div className="p-4 text-center">
                <p className="text-sm font-bold text-foreground">
                  {item.title}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Drag to compare
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================= BEST SELLERS ================= */}
      <section className="mx-auto max-w-6xl px-4 pb-14">
        <SectionHeading
          title="Best Selling Skin, Hair & Weight Loss Products"
          subtitle="Recommended for your skin, hair, and weight goals."
          align="left"
          size="lg"
        />
        {best_selling.length === 0 ? (
          <p className="text-center text-muted-foreground">
            Products are on the way.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {best_selling.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ================= TREATMENTS + TESTIMONIALS ================= */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Treatments */}
          <div className="min-w-0">
            <SectionHeading
              title="Explore Our Treatments"
              subtitle="Watch real treatment reels & transformation journeys."
              align="left"
              size="sm"
            />

            {treatmentsData.treatments.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {treatmentsData.treatments.slice(0, 2).map((t) => (
                  <Link
                    key={t.id}
                    href="/treatments"
                    className="group overflow-hidden rounded-2xl border bg-card transition-shadow hover:shadow-md"
                  >
                    {t.cover_image ? (
                      <div className="relative aspect-video">
                        <Image
                          src={t.cover_image}
                          alt={t.title}
                          fill
                          sizes="(min-width: 1024px) 280px, 50vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : null}
                    <div className="p-4">
                      <h3 className="line-clamp-2 font-bold text-foreground group-hover:text-primary">
                        {t.title}
                      </h3>
                      {t.price != null && (
                        <p className="mt-1 text-sm font-semibold text-primary">
                          ₹{t.price.toLocaleString("en-IN")} onwards
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Treatments coming soon.
              </p>
            )}

            <div className="mt-6">
              <Button asChild className="rounded-full">
                <Link href="/treatments">
                  Explore Treatments
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Testimonials */}
          <div className="min-w-0">
            <SectionHeading
              title="What Our Patients Say"
              align="left"
              size="sm"
            />
            {testimonials.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No testimonials yet.
              </p>
            ) : (
              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {testimonials.map((t, i) => (
                  <figure
                    key={`${t.name}-${i}`}
                    className="min-w-[260px] flex-1 snap-start rounded-2xl border bg-card p-5"
                  >
                    <figcaption className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Rating:
                    </figcaption>
                    <div className="mt-1 flex gap-0.5">
                      {Array.from({ length: t.stars }).map((_, s) => (
                        <StarIcon
                          key={s}
                          className="size-4 fill-primary text-primary"
                        />
                      ))}
                    </div>
                    <p className="mt-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Review:
                    </p>
                    <blockquote className="mt-1 text-sm leading-relaxed text-foreground">
                      {t.text}
                    </blockquote>
                    <p className="mt-3 text-sm font-bold text-primary">
                      {t.name}
                    </p>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA ================= */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-orange2 px-6 py-12 text-center sm:px-12">
          <h2 className="text-2xl font-extrabold text-white sm:text-4xl">
            Not sure what your skin needs?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-white/90">
            Book a consultation and get a personalised routine — or message us
            on WhatsApp for a quick answer.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="rounded-full bg-white text-primary hover:bg-white/90"
            >
              <Link href="/book-consultation">Book a Consultation</Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="rounded-full bg-olive text-white hover:bg-olive/90"
            >
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircleIcon />
                WhatsApp Us
              </a>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
