import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    q: "How can I book an appointment?",
    a: "You can call or WhatsApp us on 9422880029 / 9730601704, use the Book Consultation button, or fill in the Send Us A Message form above.",
  },
  {
    q: "What skin, hair, laser & weightloss treatments do you offer?",
    a: "We offer 100+ advanced treatments including skin rejuvenation, acne & pigmentation care, laser hair reduction, hair restoration, PRP, GFC, HIFU, body contouring, weight management, and more. Visit our Treatments page for the full list.",
  },
  {
    q: "Is the clinic open on weekends?",
    a: "The clinic is open Monday to Saturday, 9:00 AM to 8:00 PM. Sundays remain clinically closed.",
  },
];

export function MiniFaq() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
          Need Professional Advice for Your Skin or Hair?
        </h2>
        <Button asChild className="rounded-full bg-olive hover:bg-olive/90">
          <Link href="/book-consultation">Book Consultation</Link>
        </Button>
      </div>

      <Accordion type="single" collapsible className="space-y-3">
        {FAQS.map((f, i) => (
          <AccordionItem
            key={i}
            value={`faq-${i}`}
            className="rounded-2xl border bg-card px-5"
          >
            <AccordionTrigger className="py-4 text-left text-sm font-bold hover:no-underline">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
