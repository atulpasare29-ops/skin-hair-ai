"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import {
  ShieldCheck,
  Lock,
  ChevronLeft,
  CheckCircle2,
  Loader2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createConsultationPaymentAction,
  startConsultationBookingAction,
  verifyConsultationPaymentAction,
} from "@/app/actions/care";
import type { PaymentActionState } from "@/app/actions/states";
import type { ConsultationPayment } from "@/lib/api/types";
import type { BookingTreatment } from "@/lib/types";
import { loadRazorpay } from "@/lib/razorpay";

export type ConsultationBooking = {
  date: string;
  time: string;
  mode: "online" | "offline";
  category: "skin_care" | "hair_care" | "weight_management";
  name: string;
  phone: string;
  age: string;
  email: string;
  notes: string;
  treatment?: BookingTreatment | null;
};

type Phase = "idle" | "booking" | "awaiting" | "verifying" | "success";

/** Mirrors the backend default until the API returns the authoritative split. */
const CONSULTATION_FEE_INR = 500;

const CATEGORY_LABELS: Record<ConsultationBooking["category"], string> = {
  skin_care: "Skin Consultation",
  hair_care: "Hair Consultation",
  weight_management: "Weight Management",
};

function prettyDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return format(d, "EEE, d MMM yyyy");
}

export function ConsultationPaymentCard({
  booking,
  isLoggedIn,
}: {
  booking: ConsultationBooking;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [consultationId, setConsultationId] = useState<number | null>(null);
  // Payable breakdown — replaced by the API's authoritative values on booking.
  const [consultationFee, setConsultationFee] = useState(CONSULTATION_FEE_INR);
  const [treatmentFee, setTreatmentFee] = useState(
    booking.treatment?.price ?? 0,
  );
  const [treatmentName, setTreatmentName] = useState(
    booking.treatment?.name ?? "",
  );
  const [feeInr, setFeeInr] = useState(
    CONSULTATION_FEE_INR + (booking.treatment?.price ?? 0),
  );

  const busy = phase === "booking" || phase === "awaiting" || phase === "verifying";

  const buttonLabel =
    phase === "booking"
      ? "Booking appointment…"
      : phase === "awaiting"
        ? "Waiting for Razorpay…"
        : phase === "verifying"
          ? "Verifying payment…"
          : "Pay Securely";

  function goToLogin() {
    const next = window.location.pathname + window.location.search;
    router.push(`/login?next=${encodeURIComponent(next)}`);
  }

  async function pay() {
    setError(null);
    setInfo(null);
    if (!isLoggedIn) {
      goToLogin();
      return;
    }
    setPhase("booking");
    try {
      let payment: ConsultationPayment | undefined;
      let cid = consultationId;

      if (cid) {
        // Consultation already exists — refresh its Razorpay order.
        const refreshed: PaymentActionState =
          await createConsultationPaymentAction(cid);
        if (!refreshed.ok) {
          setPhase("idle");
          setError(refreshed.message);
          return;
        }
        payment = refreshed.payment;
        cid = refreshed.consultation_id ?? cid;
      } else {
        const booked: PaymentActionState = await startConsultationBookingAction(
          {
            consultation_type: booking.mode,
            consultation_category: booking.category,
            appointment_date: booking.date,
            appointment_time: booking.time,
            treatment_history: booking.notes || undefined,
            treatment_id: booking.treatment?.id,
          },
        );
        if (!booked.ok) {
          setPhase("idle");
          if (booked.needsLogin) goToLogin();
          else setError(booked.message);
          return;
        }
        cid = booked.consultation_id ?? null;
        payment = booked.payment;
        if (cid) setConsultationId(cid);
      }

      if (
        !payment ||
        payment.enabled === false ||
        payment.error === true ||
        !payment.razorpay_order_id ||
        !payment.razorpay_key_id
      ) {
        setPhase("idle");
        setError(
          payment?.message ||
            "Online payments are unavailable right now. Please try again later.",
        );
        return;
      }
      // Authoritative split from the backend (consultation + treatment).
      if (payment.consultation_fee_inr != null) {
        setConsultationFee(payment.consultation_fee_inr);
      }
      if (payment.treatment_fee_inr != null) {
        setTreatmentFee(payment.treatment_fee_inr);
      }
      if (payment.treatment_name) setTreatmentName(payment.treatment_name);
      if (payment.amount_inr) setFeeInr(payment.amount_inr);
      if (!cid) {
        setPhase("idle");
        setError("Could not create the booking.");
        return;
      }

      await openCheckout(payment, cid);
    } catch (err) {
      setPhase("idle");
      setError(err instanceof Error ? err.message : "Payment failed to start.");
    }
  }

  async function openCheckout(payment: ConsultationPayment, cid: number) {
    setPhase("awaiting");
    await loadRazorpay();
    const Ctor = window.Razorpay;
    if (!Ctor) throw new Error("Razorpay failed to load.");

    const rzp = new Ctor({
      key: payment.razorpay_key_id!,
      amount: payment.amount_paise!,
      currency: payment.currency ?? "INR",
      name: "Dr. Richa's Unique Clinic",
      description: [CATEGORY_LABELS[booking.category], treatmentName]
        .filter(Boolean)
        .join(" + "),
      order_id: payment.razorpay_order_id!,
      prefill: {
        name: booking.name || undefined,
        contact: booking.phone || undefined,
        email: booking.email || undefined,
      },
      notes: {
        consultation_id: String(cid),
        ...(booking.treatment
          ? { treatment_id: String(booking.treatment.id) }
          : {}),
      },
      theme: { color: "#f97316" },
      handler: async (res) => {
        setPhase("verifying");
        try {
          const verified: PaymentActionState =
            await verifyConsultationPaymentAction({
              consultation_id: cid,
              razorpay_order_id: res.razorpay_order_id,
              razorpay_payment_id: res.razorpay_payment_id,
              razorpay_signature: res.razorpay_signature,
            });
          if (verified.ok) {
            setPhase("success");
          } else {
            setPhase("idle");
            setError(verified.message);
          }
        } catch (err) {
          setPhase("idle");
          setError(
            err instanceof Error
              ? err.message
              : "Could not verify the payment. Contact support if you were charged.",
          );
        }
      },
      modal: {
        ondismiss: () => {
          setPhase("idle");
          setInfo("Payment cancelled — you have not been charged.");
        },
      },
    });
    rzp.open();
  }

  if (phase === "success") {
    return (
      <div className="min-h-screen bg-[#faf7f2] py-12 px-4">
        <div className="mx-auto max-w-xl">
          <div className="rounded-2xl border bg-white p-8 shadow-lg text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-green-100">
              <CheckCircle2 className="size-7 text-green-600" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">
              Payment successful!
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Your appointment is confirmed for{" "}
              <span className="font-semibold text-foreground">
                {prettyDate(booking.date)} at {booking.time || "—"}
              </span>
              . A confirmation has been sent to you.
            </p>
            <div className="mt-6 flex flex-col gap-3">
              <Button
                onClick={() => router.push("/account")}
                className="h-12 rounded-xl bg-orange-500 font-bold text-white hover:bg-orange-600"
              >
                View My Appointments
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push("/book-consultation")}
                className="h-12 rounded-xl"
              >
                Book Another Consultation
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf7f2] py-12 px-4">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900">
            Complete Your Payment
          </h1>
          <p className="text-muted-foreground mt-2">
            Pay to confirm your online appointment with Dr. Richa&apos;s Unique
            Clinic.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Left: Appointment Summary */}
          <div className="lg:col-span-3 space-y-6">
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6 border-b pb-4">
                <div className="flex size-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                  <ShieldCheck className="size-5" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">
                    Appointment Summary
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {prettyDate(booking.date)} • {booking.time || "—"}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">
                    Patient Details
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground block">
                        Full Name
                      </span>
                      <span className="font-semibold">
                        {booking.name || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Phone</span>
                      <span className="font-semibold">
                        {booking.phone || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Email</span>
                      <span className="font-semibold">
                        {booking.email || "—"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Age</span>
                      <span className="font-semibold">
                        {booking.age ? `${booking.age} yrs` : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">
                    Consultation
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground block">
                        Service
                      </span>
                      <span className="font-semibold">
                        {CATEGORY_LABELS[booking.category]}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Mode</span>
                      <span className="font-semibold">
                        {booking.mode === "online"
                          ? "Online (Video)"
                          : "In-Clinic Visit"}
                      </span>
                    </div>
                    {(treatmentName || booking.treatment) && (
                      <div className="col-span-2">
                        <span className="text-muted-foreground block">
                          Treatment
                        </span>
                        <span className="font-semibold">
                          {treatmentName || booking.treatment?.name}
                        </span>
                      </div>
                    )}
                    {booking.notes && (
                      <div className="col-span-2">
                        <span className="text-muted-foreground block">
                          Notes
                        </span>
                        <span className="font-semibold">{booking.notes}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Payment Summary */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl border bg-white p-6 shadow-lg sticky top-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex size-10 items-center justify-center rounded-full bg-green-100 text-green-700">
                  <Lock className="size-5" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Payment Summary</h2>
                  <p className="text-xs text-green-600 font-medium">
                    Payable now
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-sm border-b pb-4 mb-4">
                <div className="flex justify-between gap-3">
                  <span className="text-muted-foreground">
                    Consultation Fee
                  </span>
                  <span className="font-medium">
                    ₹{consultationFee.toLocaleString("en-IN")}
                  </span>
                </div>
                {treatmentFee > 0 && (
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">
                      {treatmentName || "Treatment"}
                    </span>
                    <span className="font-medium">
                      ₹{treatmentFee.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-end mb-6">
                <div>
                  <span className="block font-bold text-gray-900">
                    Total Amount
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Including all taxes
                  </span>
                </div>
                <span className="text-2xl font-bold text-orange-500">
                  ₹{feeInr.toLocaleString("en-IN")}
                </span>
              </div>

              {error && (
                <p className="mb-3 rounded-lg bg-red-50 p-3 text-xs text-red-600">
                  {error}
                </p>
              )}
              {info && !error && (
                <p className="mb-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
                  {info}
                </p>
              )}

              <Button
                onClick={pay}
                disabled={busy}
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold h-12 rounded-xl mb-3"
              >
                {busy ? (
                  <Loader2Icon className="mr-2 size-4 animate-spin" />
                ) : (
                  <Lock className="mr-2 size-4" />
                )}
                {buttonLabel}
              </Button>
              <p className="text-[10px] text-center text-muted-foreground mb-4 flex items-center justify-center gap-1">
                <ShieldCheck className="size-3" /> Secure payment powered by
                Razorpay
              </p>

              <Button
                variant="outline"
                onClick={() => router.back()}
                className="w-full bg-gray-800 text-white hover:bg-gray-700 h-12 rounded-xl"
              >
                <ChevronLeft className="mr-2 size-4" /> Back
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
