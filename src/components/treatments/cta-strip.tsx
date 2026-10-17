import Link from "next/link";
import { Button } from "@/components/ui/button";

export function TreatmentsCtaStrip() {
  return (
    <section className="border-y bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:py-10">
        <div>
          <p className="text-lg font-extrabold text-foreground sm:text-xl">
            Need Professional Advice For Your{" "}
            <span className="text-primary">Skin / Hair / Weight</span>?
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Book a 1-on-1 consultation with Dr. Richa&apos;s Unique Clinic.
          </p>
        </div>
        <Button
          asChild
          className="w-full rounded-full bg-olive hover:bg-olive/90 sm:w-auto"
        >
          <Link href="/book-consultation">Book Consultation</Link>
        </Button>
      </div>
    </section>
  );
}
