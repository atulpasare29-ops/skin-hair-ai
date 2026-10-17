"use server";

import { revalidatePath } from "next/cache";
import {
  addCartItems,
  addWishlistItem,
  createCheckoutOrder,
  getCart,
  getShippingRate,
  removeCartItem,
  removeWishlistItem,
  updateCartItem,
  updateCartQuantity,
  verifyCheckoutPayment,
} from "@/lib/api";
import type { ServerCartRow } from "@/lib/api/cart";
import { requireSession, type Session } from "@/lib/session";
import type {
  CheckoutStartState,
  FormState,
  ShippingRateState,
} from "./states";

/** POST /my/Add_cart — sync the local cart items to the backend. */
export async function addCartItemsAction(
  items: { product_id: number; quantity: number }[],
): Promise<void> {
  const session = await requireSession();
  await addCartItems(session.userId, items, session.token);
  revalidatePath("/cart");
}

/** PUT /my/cart/edit/{productId} — absolute quantity; 0 removes the row. */
export async function updateCartItemAction(
  productId: number,
  quantity: number,
): Promise<void> {
  const session = await requireSession();
  await updateCartItem(productId, session.userId, quantity, session.token);
  revalidatePath("/cart");
}

/** POST /my/updateQuantity — update by cart row id. */
export async function updateCartQuantityAction(
  cartId: number,
  quantity: number,
): Promise<void> {
  const session = await requireSession();
  await updateCartQuantity(cartId, quantity, session.token);
  revalidatePath("/cart");
}

/** DELETE /my/cart/delete/{productId} */
export async function removeCartItemAction(productId: number): Promise<void> {
  const session = await requireSession();
  await removeCartItem(productId, session.userId, session.token);
  revalidatePath("/cart");
}

/** POST /my/addToWishlist */
export async function addWishlistItemAction(productId: number): Promise<void> {
  const session = await requireSession();
  await addWishlistItem(session.userId, productId, session.token);
  revalidatePath("/account");
}

/** DELETE /my/removeFromWishlist */
export async function removeWishlistItemAction(productId: number): Promise<void> {
  const session = await requireSession();
  await removeWishlistItem(session.userId, productId, session.token);
  revalidatePath("/account");
}

/**
 * Make the server-side cart match the shopper's local cart:
 * absolute PUT per local product, and quantity 0 for server rows the
 * shopper no longer has (removes them). Failures are non-fatal — the
 * checkout endpoint reads the same server cart it just got written to.
 */
async function syncServerCart(
  session: Session,
  items: { product_id: number; quantity: number }[],
): Promise<void> {
  const local = new Map(
    items.map((item) => [item.product_id, Math.max(1, item.quantity)]),
  );

  let rows: ServerCartRow[] | null = null;
  try {
    rows = await getCart(session.userId, session.token);
  } catch {
    rows = null; // read unavailable — still push absolute quantities below
  }

  const writes: Promise<unknown>[] = [];
  for (const [productId, quantity] of local) {
    writes.push(
      updateCartItem(productId, session.userId, quantity, session.token),
    );
  }
  if (rows) {
    for (const row of rows) {
      if (typeof row.product_id === "number" && !local.has(row.product_id)) {
        writes.push(
          updateCartItem(row.product_id, session.userId, 0, session.token),
        );
      }
    }
  }
  await Promise.allSettled(writes);
}

/** POST /checkout/razorpay/order — syncs the cart, starts the payment flow. */
export async function createCheckoutOrderAction(input: {
  name: string;
  email: string;
  phone: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  redeem_points?: number;
  items: { product_id: number; quantity: number }[];
}): Promise<CheckoutStartState> {
  try {
    const session = await requireSession();
    if (input.items.length === 0) {
      return { ok: false, message: "Your cart is empty." };
    }

    await syncServerCart(session, input.items);

    const payload = await createCheckoutOrder(session.token, session.userId, {
      name: input.name,
      email: input.email,
      phone: input.phone,
      address1: input.address1,
      address2: input.address2,
      city: input.city,
      state: input.state,
      pincode: input.pincode,
      country: input.country,
      redeem_points: input.redeem_points,
    });

    if (!payload.ok || !payload.order || !payload.razorpay) {
      return {
        ok: false,
        message: payload.message || "Could not start checkout.",
      };
    }

    return {
      ok: true,
      message: "Order created.",
      order: payload.order,
      razorpay: payload.razorpay,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Checkout failed.",
    };
  }
}

/** GET /checkout/shipping-rate?pincode= — live Shiprocket quote for the cart. */
export async function getShippingRateAction(
  pincode: string,
): Promise<ShippingRateState> {
  try {
    const session = await requireSession();
    const res = await getShippingRate(pincode, session.token);
    const charge = Number(res.shipping_charge ?? res.charge ?? 0);
    return {
      ok: true,
      message: "Shipping rate updated.",
      shipping_charge: Number.isFinite(charge) ? charge : 0,
      weight_kg: typeof res.weight_kg === "number" ? res.weight_kg : undefined,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : "Could not fetch shipping.",
    };
  }
}

/** POST /checkout/razorpay/verify — confirm the payment signature. */
export async function verifyCheckoutPaymentAction(input: {
  internal_order_id: number;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}): Promise<FormState> {
  try {
    const session = await requireSession();
    await verifyCheckoutPayment(session.token, input);
    revalidatePath("/account");
    return { ok: true, message: "Payment verified." };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Verification failed." };
  }
}
