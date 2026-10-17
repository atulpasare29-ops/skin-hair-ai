import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, listAddresses } from "@/lib/api";
import type { Address } from "@/lib/api/types";
import { getSession } from "@/lib/session";
import { CheckoutClient } from "./checkout-client";

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

export default async function CheckoutPage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/checkout");

  const [user, addresses] = await Promise.all([
    safe(getCurrentUser(session.token), null),
    safe(listAddresses(session.userId, session.token), [] as Address[]),
  ]);

  const defaultAddress =
    addresses.find((a) => a.is_default) ?? addresses[0] ?? null;

  return (
    <CheckoutClient
      user={{
        name: user?.name ?? "",
        email: user?.email ?? "",
        phone: session.mobile ?? user?.phone ?? "",
        rewardPoints: user?.reward_points ?? 0,
      }}
      defaultAddress={defaultAddress}
    />
  );
}
