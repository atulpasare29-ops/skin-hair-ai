import type { Metadata } from "next";
import "./globals.css";
import { getSettings } from "@/lib/api";
import { getSession } from "@/lib/session";
import { getCurrentUser } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/ui/sonner";
import NextTopLoader from "nextjs-toploader";

export const metadata: Metadata = {
  title: {
    default: "Dr. Richa's Unique Clinic",
    template: "%s | Dr. Richa's Unique Clinic",
  },
  description:
    "Expert skin, hair and weight management care by Dr. Richa Jain in Nagpur. Shop dermatologist-recommended products, explore treatments and book a consultation online.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "https://drrichaaiclinic.com",
  ),
  icons: {
    icon: "/favicon.svg",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);
  const authUser = await getCurrentUser();
  const user = authUser
    ? {
        name: authUser.name || "Yogita webdock",
        email: authUser.email || "yogitawebdock@gmail.com",
        memberSince: authUser.created_at ? new Date(authUser.created_at).toLocaleString("en-US", { month: "short", year: "numeric" }) : "Apr 2026",
      }
    : { name: "Yogita webdock", email: "yogitawebdock@gmail.com", memberSince: "Apr 2026" };

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <NextTopLoader color="#f97316" showSpinner={false} />
        <CartProvider>
          <SiteHeader settings={settings} isLoggedIn={!!session} user={user} />
          <main className="flex-1">{children}</main>
          <SiteFooter settings={settings} />
          <Toaster richColors closeButton />
        </CartProvider>
      </body>
    </html>
  );
}
