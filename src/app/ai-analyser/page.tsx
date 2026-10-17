import Link from "next/link";
import Image from "next/image";
import {
  BarChart3Icon,
  BadgeCheckIcon,
  CameraIcon,
  ChevronDownIcon,
  InfoIcon,
  LockIcon,
  ScanFaceIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
  StethoscopeIcon,
  ZapIcon,
} from "lucide-react";
import { getSettings } from "@/lib/api";
import { getSession } from "@/lib/session";
import { SectionHeading } from "@/components/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SkinScanFlow } from "@/components/ai-analysis/skin-scan-flow";
import { AiAnalyserFaq } from "@/components/ai-analysis/ai-analyser-faq";
import { HeroCarousel } from "@/components/ai-analysis/hero-carousel";
import { ExampleReport } from "@/components/ai-analysis/example-report";

export const metadata = {
  title: "AI Skin & Hair Analyzer",
  description:
    "Smart AI technology that analyses your skin & hair and recommends what's best for you.",
};

/* ---------------- Local content ---------------- */

const heroBullets = [
  { icon: ZapIcon, text: "Advanced AI scans your skin & hair in seconds" },
  { icon: BarChart3Icon, text: "Detects concerns with 95% accuracy" },
  {
    icon: SparklesIcon,
    text: "Personalized product & treatment recommendations",
  },
  { icon: StethoscopeIcon, text: "Dermatologist backed. Clinically trusted." },
];

const trustBadges = [
  {
    icon: LockIcon,
    title: "100% Secure",
    desc: "Your data is safe and private",
  },
  {
    icon: ZapIcon,
    title: "Instant Results",
    desc: "Get your analysis in seconds",
  },
  {
    icon: ScanFaceIcon,
    title: "AI Powered",
    desc: "Advanced technology for accurate results",
  },
  {
    icon: BadgeCheckIcon,
    title: "Expert Backed",
    desc: "Trusted by 1,00,000+ happy customers",
  },
];

const steps = [
  {
    step: "Step 1: Snap A Selfie",
    desc: "Use your camera to analyze your skin/hair in seconds.",
    image: "/ai/steps/snapselfi.jpg",
    overlay: "frame", // shows face outline
  },
  {
    step: "Step 2: Review Your Results",
    desc: "Identify your skin/hair strengths and top concerns.",
    image: "/ai/steps/process.jpg",
    overlay: "dots", // shows analysis dots
  },
  {
    step: "Step 3: Discover Your Personalized Regimen",
    desc: "Get recommended treatments, products, routines and tips.",
    image: "/ai/steps/richa_product.png",
    overlay: "products", // just a product shot
  },
];

const faqs = [
  {
    q: "What makes this platform different from others?",
    a: "Our platform combines advanced AI technology with 26+ years of clinical expertise, ensuring every recommendation is not just automated, but medically informed. Backed by a legacy of 30 National and 9 International awards, our approach blends innovation with proven trust and results.",
  },
  {
    q: "How accurate is the AI analysis?",
    a: "The system is designed to deliver highly reliable results by following expert-backed parameters and clinical logic. It is built to closely replicate professional-level assessments.",
  },
  {
    q: "How does the routine tracker work?",
    a: "The app allows you to log your daily routine and track progress over time. It also sends reminder notifications to help you maintain consistency.",
  },
  {
    q: "How do doctors analyze my condition online?",
    a: "Doctors review your uploaded images, AI-generated reports, and case history, followed by direct interaction during consultation to ensure an accurate diagnosis.",
  },
  {
    q: "How do I book an appointment and confirm it?",
    a: "Choose your service, select a time slot, and book instantly. You will receive confirmation via app, SMS, or email.",
  },
  {
    q: "What if I have a query regarding recommended products or treatments?",
    a: "You can book an online or offline consultation to connect with our experts. Our team is available from 10 AM to 7 PM to guide you and address all your concerns.",
  },
  {
    q: "How is the AI system developed?",
    a: "Our AI system is developed using a combination of dermatological datasets, clinical imaging standards, and continuous validation by our medical team. It is regularly updated to reflect the latest advancements in aesthetic and hair science.",
  },
  {
    q: "Are doctors involved in my treatment plan?",
    a: "Yes. While AI gives you instant insights, a certified doctor reviews your report and may adjust recommendations based on your medical history, skin type, and goals.",
  },
  {
    q: "How can I educate myself about skin, hair, or weight management?",
    a: "We publish guides, blogs, and short videos in our Learn section. Our doctors also provide personalized aftercare instructions for every treatment.",
  },
  {
    q: "How soon will I see results?",
    a: "Results vary by concern and treatment. Most patients notice early changes within 2–4 weeks, with significant improvements typically visible after 8–12 weeks of consistent care.",
  },
  {
    q: "Can I book treatments and visit the clinic later?",
    a: "Yes. You can book now and choose a convenient date to visit the clinic. Your booking remains valid as long as you reschedule within the allowed window.",
  },
  {
    q: "How can I directly contact you for offline booking?",
    a: "You can call or WhatsApp us on 9422880029 / 9730601704, or use our Book Consultation option. Our team responds during clinic hours (10 AM – 7 PM).",
  },
];

/* ---------------- Page ---------------- */

export default async function AiAnalyserPage() {
  const [settings, session] = await Promise.all([
    getSettings(),
    getSession(),
  ]);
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
          {/* breadcrumb */}
          <nav className="mb-4 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <span className="mx-1.5">/</span>
            <span className="font-semibold text-foreground">AI Analyzer</span>
          </nav>

          <div className="grid items-center gap-10 lg:grid-cols-2">
            {/* Left */}
            <div className="flex flex-col gap-5">
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                AI Skin &amp; Hair{" "}
                <span className="text-primary">Analyzer</span>
              </h1>
              <p className="max-w-lg text-base text-muted-foreground sm:text-lg">
                Smart AI technology that analyzes your skin &amp; hair and
                recommends what&apos;s best for you.
              </p>

              <ul className="space-y-2.5">
                {heroBullets.map((b) => (
                  <li
                    key={b.text}
                    className="flex items-center gap-2.5 text-sm text-foreground"
                  >
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary/10">
                      <b.icon className="size-3.5 text-primary" />
                    </span>
                    {b.text}
                  </li>
                ))}
              </ul>

              <div className="mt-2 flex flex-wrap gap-3">
                <Button asChild size="lg" className="rounded-full px-6">
                  <Link href="#start-analysis">
                    <SparklesIcon />
                    Start AI Analysis
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full border-border px-6"
                >
                  <Link href="#how-it-works">
                    <InfoIcon />
                    How It Works
                  </Link>
                </Button>
              </div>

              {/* Trust badges */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                {trustBadges.map((t) => (
                  <div key={t.title} className="flex items-start gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                      <t.icon className="size-4 text-primary" />
                    </span>
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        {t.title}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {t.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: hero illustration */}
            <HeroCarousel
              images={[
                "/ai/steps/snapselfi.jpg",
                "/ai/steps/process.jpg",
                "/ai/steps/richa_product.png",
              ]}
              alt="AI Skin & Hair Analyzer"
            />
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading
          title="How It Works"
          subtitle="3 simple steps to get your personalized Recommendations."
          size="md"
        />

        <div className="grid gap-6 sm:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.step}
              className="flex flex-col items-center text-center"
            >
              <div className="relative size-40 overflow-hidden rounded-full border-4 border-white shadow-lg sm:size-48">
                <Image
                  src={s.image}
                  alt={s.step}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
                {/* decorative overlay per step */}
                {s.overlay === "frame" && (
                  <span className="pointer-events-none absolute inset-4 rounded-2xl border-2 border-white/90" />
                )}
                {s.overlay === "dots" && (
                  <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(236,72,153,0.6)_1.5px,transparent_2px),radial-gradient(circle_at_70%_60%,rgba(236,72,153,0.6)_1.5px,transparent_2px)]" />
                )}
              </div>
              <p className="mt-5 text-base font-extrabold text-foreground sm:text-lg">
                {s.step}
              </p>
              <p className="mt-2 max-w-[240px] text-sm text-muted-foreground">
                {s.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-olive px-8 hover:bg-olive/90"
          >
            <Link href="#start-analysis">Start AI Analysis</Link>
          </Button>
        </div>
      </section>

      {/* ================= START AI ANALYSIS (trigger cards) ================= */}
      <section id="start-analysis" className="border-y bg-cream/60">
        <div className="mx-auto max-w-6xl px-4 pt-14 pb-4">
          <SectionHeading
            title="Start AI Analysis"
            subtitle="Before scanning, read the instructions. Then capture a clear photo and run AI analysis."
            size="md"
          />
        </div>

        {/* SkinScanFlow renders the two trigger cards + owns modal state */}
        <SkinScanFlow isLoggedIn={Boolean(session)} />

        <div className="pb-14" />
      </section>

      {/* ================= EXAMPLE REPORT ================= */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionHeading title="Example Report" align="left" size="md" />
        <div className="mt-6">
          <ExampleReport />
        </div>
      </section>
      {/* ================= FAQs ================= */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-3xl border bg-card p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
                FAQs
              </h2>
              <p className="mt-1 max-w-xl text-sm text-muted-foreground">
                Quick answers to common questions about our AI analysis, expert
                guidance, appointments, products, and treatments.
              </p>
            </div>
            <Button
              asChild
              className="rounded-full bg-primary hover:bg-primary/90"
            >
              <Link href="/book-consultation">Book Consultation</Link>
            </Button>
          </div>

          <AiAnalyserFaq faqs={faqs} />
        </div>
      </section>
    </>
  );
}

/* ---------------- Small pieces ---------------- */

function ReportField({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-xl font-extrabold text-foreground">{value}</p>
      <p className="text-[11px] text-muted-foreground">{sub}</p>
    </div>
  );
}
