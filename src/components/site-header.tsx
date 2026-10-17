"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  MenuIcon,
  ShoppingBagIcon,
  User,
  Clock,
  Heart,
  LogOut,
  ChevronRight,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useCart } from "@/lib/cart";
import { BrandLogo } from "@/components/brand-logo";
import { CartDrawer } from "@/components/cart-drawer";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/ai-analyser", label: "Ai Analyser" },
  { href: "/about", label: "About us" },
  { href: "/products", label: "Products" },
  { href: "/treatments", label: "Treatments" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({
  settings,
  isLoggedIn = false,
  // Added a `user` prop so you can pass real user data here later
  user = {
    name: "Yogita webdock",
    email: "yogitawebdock@gmail.com",
    memberSince: "Apr 2026",
  },
}: {
  settings: SiteSettings;
  isLoggedIn?: boolean;
  user?: { name: string; email: string; memberSince?: string };
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { count, setOpen } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4">
        <BrandLogo settings={settings} />

        <nav className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-secondary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative inline-flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
            aria-label={`Open cart, ${count} items`}
          >
            <ShoppingBagIcon className="size-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </button>

          {/* Conditionally render Profile Dropdown or Login Button */}
          {isLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden size-9 items-center justify-center rounded-full bg-green-800 text-white transition-colors hover:bg-green-700 sm:inline-flex">
                  <User className="size-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[280px] p-0">
                {/* Dropdown Header */}
                <div className="flex items-start gap-3 p-4 pb-2">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green-800 text-white">
                    <User className="size-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold leading-none">
                      {user.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                    <p className="text-[10px] text-muted-foreground pt-1">
                      Member Since {user.memberSince}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />

                {/* Navigation Links */}
                <div className="p-1">
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 py-2"
                    onClick={() => router.push("/account")}
                  >
                    <User className="size-4" />
                    <span>My Profile</span>
                    <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 py-2"
                    onClick={() => router.push("/account")}
                  >
                    <Clock className="size-4" />
                    <span>Routine Tracker</span>
                    <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 py-2"
                    onClick={() => router.push("/account")}
                  >
                    <ShoppingBagIcon className="size-4" />
                    <span>My Orders</span>
                    <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 py-2"
                    onClick={() => router.push("/account")}
                  >
                    <Heart className="size-4" />
                    <span>Wishlist</span>
                    <ChevronRight className="ml-auto size-4 text-muted-foreground" />
                  </DropdownMenuItem>
                </div>

                <DropdownMenuSeparator />

                {/* Logout */}
                <div className="p-1">
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 py-2 text-red-600 focus:text-red-600"
                    onClick={() => router.push("/login")}
                  >
                    <LogOut className="size-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild className="hidden rounded-full sm:inline-flex">
              <Link href="/login">Login</Link>
            </Button>
          )}

          <Button asChild className="hidden rounded-full sm:inline-flex">
            <Link href="/book-consultation">{settings.header.cta_text}</Link>
          </Button>

          <MobileMenu settings={settings} isLoggedIn={isLoggedIn} />
        </div>
      </div>

      <CartDrawer />
    </header>
  );
}

function MobileMenu({
  settings,
  isLoggedIn,
}: {
  settings: SiteSettings;
  isLoggedIn: boolean;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open menu"
        >
          <MenuIcon className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 px-2">
          {NAV.map((item) => (
            <SheetTrigger key={item.href} asChild>
              <Link
                href={item.href}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {item.label}
              </Link>
            </SheetTrigger>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-2">
          <Button asChild variant="outline" className="w-full rounded-full">
            <Link href={isLoggedIn ? "/account" : "/login"}>
              {isLoggedIn ? "My Account" : "Login"}
            </Link>
          </Button>
          <Button asChild className="w-full rounded-full">
            <Link href="/book-consultation">{settings.header.cta_text}</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
