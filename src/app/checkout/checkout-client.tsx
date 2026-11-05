"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  CreditCardIcon,
  Loader2Icon,
  LockIcon,
  MapPinIcon,
  ShoppingBagIcon,
  SparklesIcon,
  UserIcon,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatINR } from "@/lib/format";
import { loadRazorpay } from "@/lib/razorpay";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import {
  createCheckoutOrderAction,
  getShippingRateAction,
  verifyCheckoutPaymentAction,
} from "@/app/actions/shop";
import type { Address } from "@/lib/api/types";

type Props = {
  user: { name: string; email: string; phone: string; rewardPoints: number };
  defaultAddress: Address | null;
};

type Phase = "idle" | "creating" | "payment" | "verifying" | "done";
// ✅ ADD this
type FormState = {
  name: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
};

type FieldErrors = Partial<Record<keyof FormState, string>>;
/* ---------- Helpers ---------- */

/** "+91 98765 43210" / "09876543210" / "9876543210" → "9876543210" */
function normalizePhoneForDisplay(raw: string): string {
  if (!raw) return "";
  const d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) return d.slice(2);
  if (d.length === 11 && d.startsWith("0")) return d.slice(1);
  if (d.length > 10) return d.slice(-10);
  return d;
}

/** Accepts 10-digit (6-9 leading), or 11/12 with 0/91 prefix. */
function isValidIndianMobile(raw: string): boolean {
  const d = raw.replace(/\D/g, "");
  let mobile = d;
  if (d.length === 12 && d.startsWith("91")) mobile = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) mobile = d.slice(1);
  return mobile.length === 10 && /^[6-9]/.test(mobile);
}

/* ---------- Field with inline error ---------- */

function Field({
  id,
  label,
  error,
  className,
  ...input
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </Label>
      <Input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          "h-10",
          error && "border-destructive focus-visible:ring-destructive",
        )}
        {...input}
      />
      {error ? (
        <p
          id={`${id}-error`}
          className="mt-1 text-xs font-medium text-destructive"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* ---------- Component ---------- */

export function CheckoutClient({ user, defaultAddress }: Props) {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();

  /* --- Initial form state: prefill user + defaultAddress --- */
  const [form, setForm] = useState<FormState>(() => ({
    name: user?.name?.trim() || "",
    email: user?.email?.trim() || "",
    phone: normalizePhoneForDisplay(user?.phone || ""),
    address1: defaultAddress?.address_line1 ?? "",
    address2: defaultAddress?.address_line2 ?? "",
    city: defaultAddress?.city ?? "",
    state: defaultAddress?.state ?? "",
    pincode: defaultAddress?.pincode ?? "",
    country: defaultAddress?.country || "India",
  }));

  const [quote, setQuote] = useState<{
    pincode: string;
    charge: number;
  } | null>(null);
  const [quoteError, setQuoteError] = useState<{
    pincode: string;
    message: string;
  } | null>(null);
  const [redeem, setRedeem] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  // ✅ ADD this
  type FormState = {
    name: string;
    email: string;
    phone: string;
    address1: string;
    address2: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };

  /* --- Defensive sync: if user/defaultAddress arrive AFTER mount --- */
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      name: prev.name || (user?.name?.trim() ?? ""),
      email: prev.email || (user?.email?.trim() ?? ""),
      phone: prev.phone || normalizePhoneForDisplay(user?.phone || ""),
    }));
  }, [user?.name, user?.email, user?.phone]);

  useEffect(() => {
    if (!defaultAddress) return;
    setForm((prev) => ({
      ...prev,
      address1: prev.address1 || defaultAddress.address_line1 || "",
      address2: prev.address2 || defaultAddress.address_line2 || "",
      city: prev.city || defaultAddress.city || "",
      state: prev.state || defaultAddress.state || "",
      pincode: prev.pincode || defaultAddress.pincode || "",
      country: prev.country || defaultAddress.country || "India",
    }));
  }, [defaultAddress]);

  /* --- Track what was prefilled, for the UI indicator --- */
  const prefilled = useMemo(
    () => ({
      contact: !!(user?.name && user?.email && user?.phone),
      address: !!defaultAddress,
    }),
    [user, defaultAddress],
  );

  /* --- Per-field validation --- */
  const validateField = (
    key: keyof FormState,
    value: string,
  ): string | undefined => {
    switch (key) {
      case "name":
        return value.trim() ? undefined : "Please enter your name.";
      case "email":
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? undefined
          : "Please enter a valid email address.";
      case "phone":
        return isValidIndianMobile(value)
          ? undefined
          : "Enter a valid 10-digit mobile number.";
      case "address1":
        return value.trim() ? undefined : "Please enter your address.";
      case "city":
        return value.trim() ? undefined : "Please enter your city.";
      case "state":
        return value.trim() ? undefined : "Please enter your state.";
      case "pincode":
        return /^\d{6}$/.test(value.trim())
          ? undefined
          : "Enter a valid 6-digit pincode.";
      default:
        return undefined;
    }
  };

  // from: key: keyof typeof form
  // to:   key: keyof FormState
  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));

    // Re-validate this field if it was already showing an error
    if (fieldErrors[key]) {
      const err = validateField(key, value);
      setFieldErrors((prev) => ({ ...prev, [key]: err }));
    }

    // Clear the global banner as soon as user starts fixing things
    if (error) setError(null);
  };

  const pincode = form.pincode.trim();
  const validPincode = /^\d{6}$/.test(pincode);
  const hasQuote = quote !== null && quote.pincode === pincode;

  /* --- Live Shiprocket quote --- */
  useEffect(() => {
    if (!/^\d{6}$/.test(form.pincode.trim())) return;
    const pin = form.pincode.trim();
    let cancelled = false;
    const timer = setTimeout(() => {
      getShippingRateAction(pin)
        .then((res) => {
          if (cancelled) return;
          if (res.ok && typeof res.shipping_charge === "number") {
            setQuote({ pincode: pin, charge: res.shipping_charge });
          } else {
            setQuoteError({ pincode: pin, message: res.message });
          }
        })
        .catch(() => {
          if (cancelled) return;
          setQuoteError({
            pincode: pin,
            message: "Could not fetch the shipping rate.",
          });
        });
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.pincode]);

  const shipping = validPincode && hasQuote ? quote.charge : null;
  const errorForPin =
    quoteError !== null && quoteError.pincode === pincode && !hasQuote;
  const shippingLoading =
    validPincode && !hasQuote && (quoteError === null || !errorForPin);
  const shippingError = validPincode && errorForPin ? quoteError.message : null;

  /* --- Rewards --- */
  const redeemPoints = useMemo(() => {
    const value = parseInt(redeem, 10);
    if (Number.isNaN(value) || value <= 0) return 0;
    return Math.min(value, user.rewardPoints);
  }, [redeem, user.rewardPoints]);
  const discount = redeemPoints;

  const shippingCharge = shipping ?? 0;
  const total = Math.max(0, subtotal + shippingCharge - discount);
  const busy =
    phase === "creating" || phase === "payment" || phase === "verifying";

  /* --- Submit --- */
  async function handlePay() {
    if (busy || phase === "done") return;
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    // Full validation → collect all errors, focus first bad field
    const errs: FieldErrors = {};
    (
      [
        "name",
        "email",
        "phone",
        "address1",
        "city",
        "state",
        "pincode",
      ] as const
    ).forEach((f) => {
      const err = validateField(f, form[f]);
      if (err) errs[f] = err;
    });
    setFieldErrors(errs);

    const firstKey = Object.keys(errs)[0] as keyof typeof errs | undefined;
    if (firstKey) {
      setError("Please fix the highlighted fields below.");
      // Scroll to the first invalid field
      const el = document.getElementById(
        `co-${firstKey === "address1" ? "address1" : firstKey}`,
      );
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      (el as HTMLInputElement | null)?.focus();
      return;
    }

    if (shipping === null) {
      setError("Wait for the shipping rate for your pincode, then try again.");
      return;
    }

    setError(null);
    setPhase("creating");

    try {
      const phone = normalizePhoneForDisplay(form.phone);

      const start = await createCheckoutOrderAction({
        name: form.name.trim(),
        email: form.email.trim(),
        phone,
        address1: form.address1.trim(),
        address2: form.address2.trim() || undefined,
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        country: form.country.trim() || "India",
        redeem_points: redeemPoints || undefined,
        items: items.map((item) => ({
          product_id: item.product.id,
          quantity: item.quantity,
        })),
      });

      if (!start.ok || !start.order || !start.razorpay) {
        setError(start.message || "Could not start checkout.");
        setPhase("idle");
        return;
      }

      await loadRazorpay();
      const Ctor = window.Razorpay;
      if (!Ctor) throw new Error("Razorpay failed to load.");

      const order = start.order;
      setPhase("payment");

      const razorpay = new Ctor({
        key: start.razorpay.key_id,
        amount: start.razorpay.amount,
        currency: start.razorpay.currency,
        order_id: order.razorpay_order_id,
        name: "Richa AI Clinic",
        description: `Order #${order.id}`,
        prefill: {
          name: form.name.trim(),
          contact: phone,
          email: form.email.trim(),
        },
        notes: { internal_order_id: String(order.id) },
        theme: { color: "#4b5c3d" },
        handler: async (response) => {
          setPhase("verifying");
          const result = await verifyCheckoutPaymentAction({
            internal_order_id: order.id,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          if (result.ok) {
            setPhase("done");
            clear();
            router.push(`/checkout/success?order_id=${order.id}`);
          } else {
            setError(result.message || "Payment verification failed.");
            setPhase("idle");
          }
        },
        modal: {
          ondismiss: () => {
            setPhase((current) => (current === "payment" ? "idle" : current));
          },
        },
      });

      razorpay.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed to start.");
      setPhase("idle");
    }
  }

  /* --- Phase: done --- */
  if (phase === "done") {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-24 text-center">
        <Loader2Icon className="size-10 animate-spin text-primary" />
        <h1 className="text-2xl font-extrabold text-foreground">
          Payment successful
        </h1>
        <p className="text-muted-foreground">Opening your order…</p>
      </div>
    );
  }

  /* --- Empty cart --- */
  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 py-24 text-center">
        <ShoppingBagIcon className="size-12 text-muted-foreground" />
        <h1 className="text-2xl font-extrabold text-foreground">
          Your cart is empty
        </h1>
        <p className="text-muted-foreground">
          Add doctor-recommended products before checking out.
        </p>
        <Button asChild className="rounded-full">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Checkout
        </h1>
        <Button asChild variant="ghost" className="rounded-full">
          <Link href="/cart">
            <ArrowLeftIcon />
            Back to cart
          </Link>
        </Button>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-6 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive"
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <section className="rounded-2xl border bg-card p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-foreground">
                Delivery address
              </h2>
              {prefilled.contact || prefilled.address ? (
                <span className="flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                  <UserIcon className="size-3" />
                  Pre-filled from your account
                </span>
              ) : null}
            </div>

            {prefilled.address ? (
              <div className="mb-4 flex items-start gap-2 rounded-lg bg-secondary/50 p-3 text-xs text-muted-foreground">
                <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  Using your saved delivery address. You can edit any field
                  below.
                </span>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="co-name"
                label="Full name"
                value={form.name}
                onChange={(e) => setField("name", e.target.value)}
                onBlur={() => {
                  const err = validateField("name", form.name);
                  setFieldErrors((prev) => ({ ...prev, name: err }));
                }}
                error={fieldErrors.name}
                autoComplete="name"
                required
              />
              <Field
                id="co-email"
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                onBlur={() => {
                  const err = validateField("email", form.email);
                  setFieldErrors((prev) => ({ ...prev, email: err }));
                }}
                error={fieldErrors.email}
                autoComplete="email"
                required
              />
              <Field
                id="co-phone"
                label="Mobile number"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => {
                  // Keep only digits, cap at 10
                  setField(
                    "phone",
                    e.target.value.replace(/\D/g, "").slice(0, 10),
                  );
                }}
                onBlur={() => {
                  const err = validateField("phone", form.phone);
                  setFieldErrors((prev) => ({ ...prev, phone: err }));
                }}
                error={fieldErrors.phone}
                autoComplete="tel"
                maxLength={10}
                required
              />
              <Field
                id="co-pincode"
                label="Pincode"
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={(e) => {
                  setField(
                    "pincode",
                    e.target.value.replace(/\D/g, "").slice(0, 6),
                  );
                }}
                onBlur={() => {
                  const err = validateField("pincode", form.pincode);
                  setFieldErrors((prev) => ({ ...prev, pincode: err }));
                }}
                error={fieldErrors.pincode}
                autoComplete="postal-code"
                required
              />
              <Field
                id="co-address1"
                label="Address line 1"
                className="sm:col-span-2"
                value={form.address1}
                onChange={(e) => setField("address1", e.target.value)}
                onBlur={() => {
                  const err = validateField("address1", form.address1);
                  setFieldErrors((prev) => ({ ...prev, address1: err }));
                }}
                error={fieldErrors.address1}
                autoComplete="address-line1"
                required
              />
              <Field
                id="co-address2"
                label="Address line 2 (optional)"
                className="sm:col-span-2"
                value={form.address2}
                onChange={(e) => setField("address2", e.target.value)}
                autoComplete="address-line2"
              />
              <Field
                id="co-city"
                label="City"
                value={form.city}
                onChange={(e) => setField("city", e.target.value)}
                onBlur={() => {
                  const err = validateField("city", form.city);
                  setFieldErrors((prev) => ({ ...prev, city: err }));
                }}
                error={fieldErrors.city}
                autoComplete="address-level2"
                required
              />
              <Field
                id="co-state"
                label="State"
                value={form.state}
                onChange={(e) => setField("state", e.target.value)}
                onBlur={() => {
                  const err = validateField("state", form.state);
                  setFieldErrors((prev) => ({ ...prev, state: err }));
                }}
                error={fieldErrors.state}
                autoComplete="address-level1"
                required
              />
            </div>
          </section>

          {user.rewardPoints > 0 ? (
            <section className="rounded-2xl border bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
                  <SparklesIcon className="size-4 text-primary" />
                  Reward points
                </h2>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">
                  {user.rewardPoints} available
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Redeem your points at checkout — 1 point = ₹1 off your order.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={user.rewardPoints}
                  placeholder="Points to redeem"
                  className="h-10 w-44"
                  value={redeem}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setRedeem(
                      raw === ""
                        ? ""
                        : String(
                            Math.max(
                              0,
                              Math.min(
                                parseInt(raw, 10) || 0,
                                user.rewardPoints,
                              ),
                            ),
                          ),
                    );
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setRedeem(String(user.rewardPoints))}
                >
                  Use all
                </Button>
                {redeemPoints > 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="rounded-full"
                    onClick={() => setRedeem("")}
                  >
                    Clear
                  </Button>
                ) : null}
              </div>
              {redeemPoints > 0 ? (
                <p className="mt-3 text-sm font-semibold text-olive">
                  You save {formatINR(discount)} with {redeemPoints} points.
                </p>
              ) : null}
            </section>
          ) : null}
        </div>

        <aside className="h-fit rounded-2xl border bg-card p-6 lg:sticky lg:top-24">
          <h2 className="mb-4 text-lg font-bold text-foreground">
            Order summary
          </h2>

          <ul className="mb-4 flex flex-col gap-2.5 text-sm">
            {items.map((item) => (
              <li
                key={item.product.id}
                className="flex items-start justify-between gap-3"
              >
                <span className="text-muted-foreground">
                  {item.product.name}{" "}
                  <span className="font-medium text-foreground">
                    × {item.quantity}
                  </span>
                </span>
                <span className="shrink-0 font-semibold">
                  {formatINR((item.product.selling_price ?? 0) * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-semibold">{formatINR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="flex items-center gap-1.5 font-semibold">
                {shippingLoading ? (
                  <>
                    <Loader2Icon className="size-3.5 animate-spin" />
                    Calculating…
                  </>
                ) : shipping === null ? (
                  <span className="font-normal text-muted-foreground">
                    Enter pincode
                  </span>
                ) : shippingCharge === 0 ? (
                  "Free"
                ) : (
                  formatINR(shippingCharge)
                )}
              </dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  Rewards ({redeemPoints} pts)
                </dt>
                <dd className="font-semibold text-olive">
                  − {formatINR(discount)}
                </dd>
              </div>
            ) : null}
          </dl>
          {shippingError ? (
            <p className="mt-2 text-xs text-destructive">{shippingError}</p>
          ) : null}

          <Separator className="my-4" />
          <div className="flex justify-between text-base">
            <span className="font-semibold text-foreground">Total</span>
            <span className="text-xl font-extrabold text-foreground">
              {formatINR(total)}
            </span>
          </div>

          <Button
            size="lg"
            className="mt-6 w-full rounded-full bg-olive text-white hover:bg-olive/90"
            onClick={handlePay}
            disabled={busy}
          >
            {phase === "creating" ? (
              <>
                <Loader2Icon className="animate-spin" />
                Starting payment…
              </>
            ) : phase === "payment" ? (
              "Complete the payment in the popup"
            ) : phase === "verifying" ? (
              <>
                <Loader2Icon className="animate-spin" />
                Verifying payment…
              </>
            ) : (
              <>
                <CreditCardIcon />
                Pay {formatINR(total)}
              </>
            )}
          </Button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <LockIcon className="size-3.5" />
            Secure payments processed by Razorpay.
          </p>
        </aside>
      </div>
    </div>
  );
}
