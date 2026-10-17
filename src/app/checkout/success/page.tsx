import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  CheckCircle2Icon,
  GiftIcon,
  MapPinIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";
import { trackOrder } from "@/lib/api";
import { formatDate, formatINR } from "@/lib/format";
import { getSession } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Order Confirmed",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ order_id?: string }> };

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { order_id } = await searchParams;
  const orderId = Number.parseInt(order_id ?? "", 10);
  if (!orderId || orderId < 1) notFound();

  const session = await getSession();
  if (!session) {
    redirect(
      `/login?next=${encodeURIComponent(`/checkout/success?order_id=${orderId}`)}`,
    );
  }

  let order: Awaited<ReturnType<typeof trackOrder>> = null;
  try {
    order = await trackOrder(orderId, session.token);
  } catch {
    order = null;
  }
  if (!order) notFound();

  const discount = Math.max(
    0,
    order.subtotal + order.shipping_charge - order.total_amount,
  );
  const address = order.shipping_address;
  const trackingUrl = order.shiprocket_tracking_url;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="flex flex-col items-center gap-3 text-center">
        <CheckCircle2Icon className="size-14 text-olive" />
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Payment successful
        </h1>
        <p className="text-muted-foreground">
          Order <span className="font-bold text-foreground">#{order.id}</span>{" "}
          placed on {formatDate(order.created_at)} ·{" "}
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold uppercase">
            {order.status}
          </span>
        </p>
      </div>

      <section className="mt-8 rounded-2xl border bg-card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-foreground">
          <PackageIcon className="size-4 text-primary" />
          Items
        </h2>
        <ul className="flex flex-col gap-3 text-sm">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3"
            >
              <span className="text-muted-foreground">
                {item.name ?? `Product #${item.product_id}`}{" "}
                <span className="font-medium text-foreground">
                  × {item.quantity}
                </span>
              </span>
              <span className="shrink-0 font-semibold">
                {formatINR(item.line_total)}
              </span>
            </li>
          ))}
        </ul>

        <Separator className="my-4" />

        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-semibold">{formatINR(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="font-semibold">
              {order.shipping_charge === 0
                ? "Free"
                : formatINR(order.shipping_charge)}
            </dd>
          </div>
          {discount > 0 ? (
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Rewards discount</dt>
              <dd className="font-semibold text-olive">
                − {formatINR(discount)}
              </dd>
            </div>
          ) : null}
        </dl>

        <Separator className="my-4" />
        <div className="flex justify-between text-base">
          <span className="font-semibold text-foreground">Total paid</span>
          <span className="text-xl font-extrabold text-foreground">
            {formatINR(order.total_amount)}
          </span>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border bg-card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-foreground">
          <TruckIcon className="size-4 text-primary" />
          Delivery
        </h2>
        {order.shiprocket_awb_code || trackingUrl ? (
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              {order.shiprocket_awb_code ? (
                <p className="text-muted-foreground">
                  AWB:{" "}
                  <span className="font-semibold text-foreground">
                    {order.shiprocket_awb_code}
                  </span>
                </p>
              ) : null}
              {order.delivery_status ? (
                <p className="text-muted-foreground">
                  Status:{" "}
                  <span className="font-semibold text-foreground">
                    {order.delivery_status}
                  </span>
                </p>
              ) : null}
            </div>
            {trackingUrl ? (
              <Button
                asChild
                variant="outline"
                className="rounded-full"
              >
                <a href={trackingUrl} target="_blank" rel="noopener noreferrer">
                  Track shipment
                </a>
              </Button>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Your order is being prepared. We&apos;ll notify you as soon as it
            ships.
          </p>
        )}
      </section>

      {address ? (
        <section className="mt-6 rounded-2xl border bg-card p-6">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-foreground">
            <MapPinIcon className="size-4 text-primary" />
            Shipping to
          </h2>
          <div className="text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">
              {order.customer?.name}
            </p>
            <p>
              {address.address1}
              {address.address2 ? `, ${address.address2}` : ""}
            </p>
            <p>
              {address.city}, {address.state} {address.pincode}
            </p>
            <p>{address.country}</p>
            {order.customer?.phone ? <p>{order.customer.phone}</p> : null}
          </div>
        </section>
      ) : null}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button asChild className="rounded-full bg-olive hover:bg-olive/90">
          <Link href="/account">
            <GiftIcon />
            View rewards &amp; orders
          </Link>
        </Button>
        <Button asChild variant="outline" className="rounded-full">
          <Link href="/products">Continue shopping</Link>
        </Button>
      </div>
    </div>
  );
}
