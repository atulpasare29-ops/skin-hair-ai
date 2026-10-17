import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import {
  ConsultationPaymentCard,
  type ConsultationBooking,
} from "./payment-card";

export const metadata: Metadata = {
  title: "Complete Payment",
  description: "Pay to confirm your consultation appointment.",
};

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function categoryOf(value: string): ConsultationBooking["category"] {
  return value === "hair_care" || value === "weight_management"
    ? value
    : "skin_care";
}

function treatmentOf(
  str: (key: string) => string,
): ConsultationBooking["treatment"] {
  const id = Number(str("treatment_id"));
  if (!Number.isInteger(id) || id <= 0) return null;
  const price = Number(str("treatment_price"));
  return {
    id,
    name: str("treatment_name") || "Treatment",
    price: Number.isFinite(price) && price > 0 ? price : 0,
  };
}

export default async function PaymentPage({ params, searchParams }: Props) {
  await params;
  const sp = await searchParams;
  const str = (key: string) => {
    const v = sp[key];
    return typeof v === "string" ? v : "";
  };

  const session = await getSession();

  const booking: ConsultationBooking = {
    date: str("date"),
    time: str("time"),
    mode: str("mode") === "offline" ? "offline" : "online",
    category: categoryOf(str("category")),
    name: str("name"),
    phone: str("phone"),
    age: str("age"),
    email: str("email"),
    notes: str("notes"),
    treatment: treatmentOf(str),
  };

  return <ConsultationPaymentCard booking={booking} isLoggedIn={!!session} />;
}
