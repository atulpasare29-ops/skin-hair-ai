import Image from "next/image";
import Link from "next/link";
import type { SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

export function BrandLogo({
  settings,
  className,
}: {
  settings: Pick<SiteSettings, "site">;
  className?: string;
}) {
  const { name, logo, logo_alt } = settings.site;
  if (logo) {
    return (
      <Link href="/" className={cn("inline-flex items-center", className)}>
        <Image
          // src="/logo.png"
          src={
            logo
              ? `https://drrichaaiclinic.com/assets/images/logo.png`
              : "/logo.png"
          }
          alt={logo_alt || name}
          width={200}
          height={100}
          className=" "
          priority
        />
      </Link>
    );
  }

  return (
    <Link
      href="/"
      className={cn(
        "text-lg font-extrabold leading-tight tracking-tight text-foreground",
        className,
      )}
    >
      Dr. Richa&apos;s
      <span className="block text-primary">Unique Clinic</span>
    </Link>
  );
}
