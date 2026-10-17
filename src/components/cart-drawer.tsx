"use client";

import Link from "next/link";
import { MinusIcon, PlusIcon, ShoppingBagIcon, Trash2Icon } from "lucide-react";
import { useCart } from "@/lib/cart";
import { productHref } from "@/lib/links";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

export function CartDrawer() {
  const { items, count, subtotal, isOpen, setOpen, setQuantity, removeItem } =
    useCart();

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBagIcon className="size-4" />
            Your Cart {count > 0 && `(${count})`}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 py-16 text-center">
              <ShoppingBagIcon className="size-10 text-muted-foreground" />
              <p className="text-muted-foreground">
                Your cart is empty. Start shopping to see products here.
              </p>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/products">Browse Products</Link>
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {items.map((item) => (
                <li key={item.product.id} className="flex gap-3">
                  <Link
                    href={productHref(item.product)}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-cream"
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
                  <div className="flex flex-1 flex-col gap-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={productHref(item.product)}
                        className="line-clamp-2 text-sm font-semibold leading-snug"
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
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-1 rounded-full border bg-background">
                        <button
                          className="p-1 text-muted-foreground hover:text-foreground"
                          onClick={() =>
                            setQuantity(item.product.id, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                        >
                          <MinusIcon className="size-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          className="p-1 text-muted-foreground hover:text-foreground"
                          onClick={() =>
                            setQuantity(item.product.id, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                        >
                          <PlusIcon className="size-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold">
                        {formatINR(
                          (item.product.selling_price ?? 0) * item.quantity,
                        )}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <SheetFooter className="border-t bg-background">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="text-lg font-extrabold">
              {formatINR(subtotal)}
            </span>
          </div>
          <Separator />
          <Button
            asChild
            className="w-full rounded-full"
            disabled={items.length === 0}
          >
            <Link href="/cart">View Cart & Checkout</Link>
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}