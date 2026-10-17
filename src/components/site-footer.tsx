import Link from "next/link";
import { MailIcon, MessageCircleIcon, PhoneIcon } from "lucide-react";
import { getBlogs } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SiteSettings } from "@/lib/types";
import { BrandLogo } from "@/components/brand-logo";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/products", label: "Products" },
  { href: "/treatments", label: "Treatments" },
  { href: "/blog", label: "Blog" },
  { href: "/book-consultation", label: "Book Consultation" },
  { href: "/contact", label: "Contact" },
];

export async function SiteFooter({ settings }: { settings: SiteSettings }) {
  const blogs = await getBlogs({ per_page: 2 });

  const socialLinks = [
    {
      href: settings.social.instagram,
      label: "Instagram",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
          <path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.7.1 4.9s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.7.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2-.1-1.3-.1-1.7-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4 1.3-.1 1.7-.1 4.9-.1zM12 0C8.7 0 8.3 0 7 .1 5.7.2 4.8.4 4 .7 3.1 1 2.4 1.5 1.7 2.2 1 2.9.5 3.6.2 4.5.1 5.3-.1 6.2-.1 7.5 0 8.8 0 9.2 0 12.5s0 3.7.1 5c.1 1.3.3 2.2.6 3 .3.9.8 1.6 1.5 2.3.7.7 1.4 1.2 2.3 1.5.8.3 1.7.5 3 .6 1.3.1 1.7.1 5 .1s3.7 0 5-.1c1.3-.1 2.2-.3 3-.6.9-.3 1.6-.8 2.3-1.5.7-.7 1.2-1.4 1.5-2.3.3-.8.5-1.7.6-3 .1-1.3.1-1.7.1-5s0-3.7-.1-5c-.1-1.3-.3-2.2-.6-3-.3-.9-.8-1.6-1.5-2.3C20.4 1 19.7.5 18.8.2 18 .1 17.1-.1 15.8-.1 14.5 0 14.1 0 12.8 0zm0 5.8A6.2 6.2 0 1 0 12 18.2 6.2 6.2 0 0 0 12 5.8zm0 10.2A4 4 0 1 1 12 8a4 4 0 0 1 0 8zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9z" />
        </svg>
      ),
    },
    {
      href: settings.social.youtube,
      label: "YouTube",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12c0 1.9.2 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.3-1.9.5-3.9.5-5.8s-.2-3.9-.5-5.8zM9.5 15.6V8.4L15.8 12l-6.3 3.6z" />
        </svg>
      ),
    },
    {
      href: settings.social.facebook,
      label: "Facebook",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
          <path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z" />
        </svg>
      ),
    },
  ].filter((s) => s.href);

  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="flex flex-col gap-4 md:col-span-1">
          <BrandLogo settings={settings} />
          <p className="text-sm leading-relaxed text-muted-foreground">
            Expert skin, hair &amp; weight management care by Dr. Richa Jain.
            Science-backed treatments and personalised recommendations.
          </p>
          {socialLinks.length > 0 && (
            <div className="flex gap-2">
              {socialLinks.map(({ href, label, icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="inline-flex size-9 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {icon}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Quick Links
          </h3>
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Latest Posts
          </h3>
          {blogs.posts.length === 0 && (
            <p className="text-sm text-muted-foreground">No posts yet.</p>
          )}
          {blogs.posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col gap-0.5"
            >
              <span className="line-clamp-2 text-sm font-medium text-foreground transition-colors group-hover:text-primary">
                {post.title}
              </span>
              {post.published_at && (
                <span className="text-xs text-muted-foreground">
                  {formatDate(post.published_at)}
                </span>
              )}
            </Link>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-foreground">
            Get in Touch
          </h3>
          <p className="whitespace-pre-line text-sm text-muted-foreground">
            {settings.contact.address}
          </p>
          <a
            href={`tel:${settings.contact.phone.replace(/[^\d+]/g, "")}`}
            className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <PhoneIcon className="size-4" />
            {settings.contact.phone}
          </a>
          <a
            href={`mailto:${settings.contact.email}`}
            className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <MailIcon className="size-4" />
            {settings.contact.email}
          </a>
          {settings.contact.whatsapp_url && (
            <a
              href={settings.contact.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-olive px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <MessageCircleIcon className="size-4" />
              WhatsApp Us
            </a>
          )}
        </div>
      </div>

      <div className="border-t py-5">
        <p className="text-center text-sm text-muted-foreground">
          {settings.site.tagline}
        </p>
      </div>
    </footer>
  );
}