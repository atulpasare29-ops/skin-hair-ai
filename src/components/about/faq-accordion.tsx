import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const faqs = [
  {
    q: "How can I book appointment?",
    a: "You can call or WhatsApp us on 9422880029 / 9730601704 or use our inbuilt Book Consultation option to schedule your online or offline appointment conveniently.",
  },
  {
    q: "What kind of skin treatments do you offer?",
    a: "We offer advanced skin and laser treatments for acne, acne scars, pigmentation, dark circles, tanning, wrinkles, open pores, skin tightening, anti-ageing, melasma, stretch marks, double chin, mole & wart removal, tattoo removal, and overall skin rejuvenation. Our treatments include HydraFacial, Korean skin therapy, PRP & Exosome therapy, chemical peels, Botox, fillers, HIFU, MNRF, Q-Switch, IPL, RF, and advanced laser procedures. We also offer many other customized skin, laser, and clinical aesthetic treatments based on individual skin concerns and goals.",
  },
  {
    q: "What kind of hair treatments do you offer?",
    a: "Our clinic provides advanced hair restoration and scalp care solutions for hair fall, thinning, dandruff, baldness, weak roots, and low hair density. Treatments include Hair Transplant (FUE), PRP, GFC & Exosome therapy, laser hair regrowth, mesotherapy, Korean hair therapy, scalp treatments, hair repair, hair replacement, weaving, patches, extensions, and customized non-surgical hair restoration solutions. We also offer several other advanced hair and scalp treatments tailored to different hair concerns and restoration needs.",
  },
  {
    q: "What kind of weight loss and body treatments do you offer?",
    a: "We offer medically supervised weight management and body contouring treatments designed for fat reduction, inch loss, body shaping, skin tightening, and overall wellness. Our treatments include Cryolipolysis (fat freezing), cavitation, lipo laser, HIFU body contouring, EMS body sculpting, RF skin tightening, cellulite reduction, vacuum therapy, liquid lipo, ultrasonic slimming therapies, and customized wellness programs. We also provide many other advanced obesity management and body contouring treatments customized according to individual body goals and lifestyle needs.",
  },
  {
    q: "What is the consultation fee and doctor availability?",
    a: "The consultation fee is ₹500 for first-time visits, and it remains valid for one year. Our doctors are available from 10:00 AM to 7:30 PM for consultations and treatments.",
  },
  {
    q: "Do you offer personalized treatment plans?",
    a: "Yes. Every patient receives a detailed consultation and a fully customized treatment plan based on their concerns, goals, skin type, hair condition, body profile, and lifestyle. Our approach focuses on delivering safe, natural-looking, and long-lasting results with expert medical guidance.",
  },
  {
    q: "Is the clinic open on weekends?",
    a: "The clinic is open from Monday to Saturday, 9:00 AM to 8:00 PM. Sundays remain clinically closed.",
  },
];

export function FaqAccordion() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="text-2xl font-extrabold text-foreground sm:text-3xl">
        Frequently Asked Questions
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Find quick answers to common questions.
      </p>

      <div className="mt-6">
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((f, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className="rounded-2xl border bg-card px-5"
            >
              <AccordionTrigger className="py-4 text-left text-sm font-bold text-foreground hover:no-underline sm:text-base">
                {f.q}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
