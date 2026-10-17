"use client";

import Link from "next/link";
import {
  ArrowLeftIcon,
  CreditCardIcon,
  MinusIcon,
  PlusIcon,
  ShoppingBagIcon,
  Trash2Icon,
} from "lucide-react";
import { useCart } from "@/lib/cart";
import { productHref } from "@/lib/links";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function CartPage() {
  const { items, count, subtotal, setQuantity, removeItem, clear } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-4 py-24 text-center">
        <ShoppingBagIcon className="size-12 text-muted-foreground" />
        <h1 className="text-2xl font-extrabold text-foreground">
          Your cart is empty
        </h1>
        <p className="text-muted-foreground">
          Browse doctor-recommended products and add your favourites.
        </p>
        <Button asChild className="rounded-full">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
        Your Cart <span className="text-primary">({count})</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ul className="flex flex-col gap-4">
            {items.map((item) => (
              <li
                key={item.product.id}
                className="flex gap-4 rounded-2xl border bg-card p-4"
              >
                <Link
                  href={productHref(item.product)}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream"
                >
                  {item.product.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={productHref(item.product)}
                      className="line-clamp-2 font-bold leading-snug text-foreground hover:text-primary"
                    >
                      {item.product.name}
                    </Link>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                      aria-label={`Remove ${item.product.name}`}
                    >
                      <Trash2Icon className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1 rounded-full border bg-background">
                      <button
                        className="p-1.5 text-muted-foreground hover:text-foreground"
                        onClick={() =>
                          setQuantity(item.product.id, item.quantity - 1)
                        }
                        aria-label="Decrease quantity"
                      >
                        <MinusIcon className="size-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        className="p-1.5 text-muted-foreground hover:text-foreground"
                        onClick={() =>
                          setQuantity(item.product.id, item.quantity + 1)
                        }
                        aria-label="Increase quantity"
                      >
                        <PlusIcon className="size-3.5" />
                      </button>
                    </div>
                    <span className="font-bold">
                      {formatINR(
                        (item.product.selling_price ?? 0) * item.quantity,
                      )}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-between">
            <Button asChild variant="ghost" className="rounded-full">
              <Link href="/products">
                <ArrowLeftIcon />
                Continue Shopping
              </Link>
            </Button>
            <Button
              variant="outline"
              className="rounded-full text-destructive"
              onClick={clear}
            >
              Clear Cart
            </Button>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border bg-card p-6">
          <h2 className="mb-4 text-lg font-bold text-foreground">Summary</h2>
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd className="font-semibold">{formatINR(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd className="font-semibold">Calculated at checkout</dd>
            </div>
          </dl>
          <Separator className="my-4" />
          <div className="flex justify-between text-base">
            <span className="font-semibold text-foreground">Total</span>
            <span className="text-xl font-extrabold text-foreground">
              {formatINR(subtotal)}
            </span>
          </div>
          <Button
            asChild
            size="lg"
            className="mt-6 w-full rounded-full bg-olive text-white hover:bg-olive/90"
          >
            <Link href="/checkout">
              <CreditCardIcon />
              Proceed to Checkout
            </Link>
          </Button>
          <p className="mt-3 text-center text-xs text-muted-foreground">
            Secure payment via Razorpay — UPI, cards, netbanking and wallets.
          </p>
        </aside>
      </div>
    </div>
  );
}