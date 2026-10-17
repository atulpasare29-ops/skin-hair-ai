import { getSettings } from "@/lib/api";
import type { Branch } from "@/components/about/branch-card";
import { ContactHero } from "@/components/contact/contact-hero";
import { GetInTouch } from "@/components/contact/get-in-touch";
import { VisitClinic } from "@/components/contact/visit-clinic";
import { ContactForm } from "@/components/contact/contact-form";
import { ContactInfoSide } from "@/components/contact/contact-info-side";
import { MiniFaq } from "@/components/contact/mini-faq";
import { CtaStrip } from "@/components/about/cta-strip";

export const metadata = {
  title: "Contact Us",
  description:
    "Visit Dr. Richa's Unique Clinic in Nagpur for expert skin, hair, laser and weight-loss care. Book a consultation online or offline.",
};

export default async function ContactPage() {
  const settings = await getSettings();
  const whatsappUrl =
    settings.contact.whatsapp_url ?? settings.social.whatsapp ?? "#";

  const branches: Branch[] = [
    {
      title: "Head Clinic",
      address:
        "36, Gandhi Grain Market, Opp. Metro Pillar No. 68, Telephone Exchange Sq., Nagpur - 440008",
      phone: "9422880029, 8237711124",
      email: "dr.richauniqueclinic022@gmail.com",
      mapLink: "https://maps.google.com/?q=36+Gandhi+Grain+Market+Nagpur",
      // Add this embedUrl. Notice the "&output=embed" at the end.
      embedUrl:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3721.5380773679935!2d79.07153428048912!3d21.130974434114933!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd4c09ab7dff8a7%3A0xea0bd28554cc88ba!2sDr.%20Richa's%20Unique%20Clinic!5e0!3m2!1sen!2sin!4v1792150617778!5m2!1sen!2sin",
      socials: {
        facebook: "#",
        instagram: "#",
        whatsapp: whatsappUrl,
        youtube: "#",
      },
    },
    {
      title: "Branch Clinic",
      address:
        "Plot No. 69, Lane No. 1, Rahate Colony Sq., Wardha Road, Nagpur - 440022",
      phone: "8237711124, 8793717826",
      email: "uniqueclinic022@gmail.com",
      mapLink: "https://maps.google.com/?q=Rahate+Colony+Square+Nagpur",

      embedUrl:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3721.5380773679935!2d79.07153428048912!3d21.130974434114933!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bd4c09ab7dff8a7%3A0xea0bd28554cc88ba!2sDr.%20Richa's%20Unique%20Clinic!5e0!3m2!1sen!2sin!4v1792150617778!5m2!1sen!2sin",
      socials: {
        facebook: "#",
        instagram: "#",
        whatsapp: whatsappUrl,
        youtube: "#",
      },
    },
  ];

  return (
    <>
      <ContactHero />
      <GetInTouch />
      <VisitClinic branches={branches} />

      {/* Form + Info side */}
      <section className="mx-auto max-w-6xl px-4 pb-12">
        <h2 className="mb-6 text-2xl font-extrabold text-foreground sm:text-3xl">
          Send Us A <span className="text-primary">Message</span>
        </h2>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <ContactForm />
          <ContactInfoSide
            whatsappUrl={whatsappUrl}
            socials={settings.social}
          />
        </div>
      </section>

      <MiniFaq />
      <CtaStrip whatsappUrl={whatsappUrl} socials={settings.social} />
    </>
  );
}
