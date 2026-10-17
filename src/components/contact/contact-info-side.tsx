import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa6";
import { MessageCircleIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const HOURS = [
  { day: "Mon", time: "09:00 AM - 08:00 PM" },
  { day: "Tue", time: "09:00 AM - 08:00 PM" },
  { day: "Wed", time: "09:00 AM - 08:00 PM" },
  { day: "Thu", time: "09:00 AM - 08:00 PM" },
  { day: "Fri", time: "09:00 AM - 08:00 PM" },
  { day: "Sat", time: "09:00 AM - 08:00 PM" },
  { day: "Sun", time: "09:00 AM - 08:00 PM" },
];

export function ContactInfoSide({
  whatsappUrl = "#",
  socials = {},
}: {
  whatsappUrl?: string;
  socials?: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  };
}) {
  return (
    <div className="flex flex-col gap-6">
      <Card className="rounded-2xl border">
        <CardContent className="p-6">
          <h3 className="text-center text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Our Timings
          </h3>

          <ul className="mt-4 space-y-2">
            {HOURS.map((h) => (
              <li
                key={h.day}
                className="flex items-center justify-between border-b border-dashed pb-2 text-sm last:border-b-0"
              >
                <span className="font-bold text-primary">{h.day}</span>
                <span className="text-muted-foreground">{h.time}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border">
        <CardContent className="flex flex-wrap items-center gap-3 p-5">
          <p className="flex-1 text-xs text-muted-foreground sm:text-sm">
            Connect with us on WhatsApp for quick assistance. Follow us on
            social media for the latest updates and healthcare tips.
          </p>
          <div className="flex gap-2">
            <SocialIcon href={whatsappUrl} label="WhatsApp">
              <MessageCircleIcon className="size-4" />
            </SocialIcon>
            {socials.facebook && (
              <SocialIcon href={socials.facebook} label="Facebook">
                <FaFacebookF className="size-3.5" />
              </SocialIcon>
            )}
            {socials.instagram && (
              <SocialIcon href={socials.instagram} label="Instagram">
                <FaInstagram className="size-4" />
              </SocialIcon>
            )}
            {socials.youtube && (
              <SocialIcon href={socials.youtube} label="YouTube">
                <FaYoutube className="size-4" />
              </SocialIcon>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SocialIcon({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex size-9 items-center justify-center rounded-full border bg-background text-foreground transition hover:bg-secondary"
    >
      {children}
    </a>
  );
}
