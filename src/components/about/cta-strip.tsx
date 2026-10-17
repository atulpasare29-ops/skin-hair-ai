import Link from "next/link";
import { MessageCircleIcon } from "lucide-react";
import { FaFacebookF, FaInstagram, FaYoutube } from "react-icons/fa6";
import { Button } from "@/components/ui/button";

export function CtaStrip({
  whatsappUrl = "#",
  socials = {},
}: {
  whatsappUrl?: string;
  socials?: { facebook?: string; instagram?: string; youtube?: string };
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="font-bold text-foreground">Need Professional Advice?</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Not ready to book? Chat with us on WhatsApp or follow us on social
            media for the latest updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            asChild
            className="rounded-full bg-primary hover:bg-primary/90"
          >
            <Link href="/book-consultation">Book Consultation</Link>
          </Button>

          <div className="flex gap-2">
            <a
              href={whatsappUrl}
              aria-label="WhatsApp"
              target="_blank"
              rel="noopener noreferrer"
              className="flex size-9 items-center justify-center rounded-full border hover:bg-secondary"
            >
              <MessageCircleIcon className="size-4" />
            </a>
            {socials.facebook && (
              <a
                href={socials.facebook}
                aria-label="Facebook"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-full border hover:bg-secondary"
              >
                <FaFacebookF className="size-3.5" />
              </a>
            )}
            {socials.instagram && (
              <a
                href={socials.instagram}
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-full border hover:bg-secondary"
              >
                <FaInstagram className="size-4" />
              </a>
            )}
            {socials.youtube && (
              <a
                href={socials.youtube}
                aria-label="YouTube"
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-9 items-center justify-center rounded-full border hover:bg-secondary"
              >
                <FaYoutube className="size-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
