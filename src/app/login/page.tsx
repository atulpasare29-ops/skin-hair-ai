import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Login",
  description: "Log in with your mobile number to manage bookings and orders.",
};

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const session = await getSession();
  if (session) redirect("/account");

  const { next } = await searchParams;
  const safeNext =
    next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;

  return (
    <section className="mx-auto flex max-w-md flex-col px-4 py-16 sm:py-24">
      <h1 className="text-2xl font-extrabold text-foreground sm:text-3xl">
        Login or Sign up
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Enter your mobile number &mdash; we&apos;ll send you a one-time password.
      </p>

      <div className="mt-8">
        <LoginForm next={safeNext} />
      </div>
    </section>
  );
}
