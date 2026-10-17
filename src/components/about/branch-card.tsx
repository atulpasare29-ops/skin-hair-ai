import Link from "next/link";
import {
  MailIcon,
  MapPinIcon,
  MessageCircleIcon,
  PhoneIcon,
} from "lucide-react";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type Branch = {
  title: string;
  address: string;
  phone: string;
  email: string;
  embedUrl: string; // Changed from mapImage to embedUrl
  mapLink: string; // "Open in Maps" URL
  socials?: {
    facebook?: string;
    instagram?: string;
    whatsapp?: string;
    youtube?: string;
  };
};

export function BranchCard({ branch }: { branch: Branch }) {
  return (
    <Card className="overflow-hidden rounded-2xl border">
      <div className="grid gap-0 lg:grid-cols-[1fr_1.2fr]">
        {/* Left: details */}
        <CardContent className="p-5 sm:p-6">
          <h3 className="text-lg font-extrabold text-foreground">
            {branch.title}
          </h3>

          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="text-muted-foreground">{branch.address}</span>
            </li>
            <li className="flex gap-3">
              <PhoneIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="text-muted-foreground">{branch.phone}</span>
            </li>
            <li className="flex gap-3">
              <MailIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <span className="break-all text-muted-foreground">
                {branch.email}
              </span>
            </li>
          </ul>

          {/* Socials */}
          {branch.socials && (
            <div className="mt-4 flex gap-2">
              {branch.socials.facebook && (
                <SocialIcon href={branch.socials.facebook} label="Facebook">
                  <FaFacebookF className="size-3.5" />
                </SocialIcon>
              )}
              {branch.socials.instagram && (
                <SocialIcon href={branch.socials.instagram} label="Instagram">
                  <FaInstagram className="size-4" />
                </SocialIcon>
              )}
              {branch.socials.whatsapp && (
                <SocialIcon href={branch.socials.whatsapp} label="WhatsApp">
                  <MessageCircleIcon className="size-4" />
                </SocialIcon>
              )}
              {branch.socials.youtube && (
                <SocialIcon href={branch.socials.youtube} label="YouTube">
                  <FaYoutube className="size-4" />
                </SocialIcon>
              )}
            </div>
          )}

          <Button
            asChild
            className="mt-5 w-full rounded-full bg-primary hover:bg-primary/90"
          >
            <Link href="/book-consultation">Book Consultation</Link>
          </Button>
        </CardContent>

        {/* Right: map iframe */}
        <div className="relative min-h-[260px] border-t lg:border-l lg:border-t-0">
          <iframe
            src={branch.embedUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title={`Map for ${branch.title}`}
            className="absolute inset-0 h-full w-full object-cover"
          />

          <a
            href={branch.mapLink}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-primary shadow hover:bg-white"
          >
            <MapPinIcon className="size-3.5" />
            Open in Maps
          </a>
        </div>
      </div>
    </Card>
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
      className="flex size-8 items-center justify-center rounded-full border bg-background text-foreground transition hover:bg-secondary"
    >
      {children}
    </a>
  );
}
