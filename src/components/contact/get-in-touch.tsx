import Link from "next/link";
import { CalendarIcon, MapPinIcon, SparklesIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function GetInTouch() {
  return (
    <section id="get-in-touch" className="mx-auto max-w-6xl px-4 py-12">
      <Card className="rounded-3xl border p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
          Get In <span className="text-primary">Touch</span>
        </h2>

        <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:text-base">
          We&apos;re here to help! Contact us for appointments, questions, or
          more information about our services.
        </p>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          Not sure which treatment you need? Try our Instant{" "}
          <span className="font-semibold text-primary">
            AI Skin &amp; Hair Analysis
          </span>{" "}
          before your visit.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="rounded-full bg-primary hover:bg-primary/90"
          >
            <Link href="/book-consultation">
              <CalendarIcon />
              Book Online Appointment
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            className="rounded-full bg-olive hover:bg-olive/90"
          >
            <Link href="/book-consultation?type=offline">
              <MapPinIcon />
              Book Offline Appointment
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-full border-primary/40 text-primary hover:bg-primary/5 hover:text-primary"
          >
            <Link href="/ai-analyser">
              <SparklesIcon />
              Start AI Analysis
            </Link>
          </Button>
        </div>
      </Card>
    </section>
  );
}
