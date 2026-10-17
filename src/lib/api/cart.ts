import { apiFetch, apiSend, qs } from "./client";
import type { CartItemInput, WishlistPayload } from "./types";

type OkData<T> = { ok: boolean; message?: string; data?: T };

// ---------- Cart ----------

/** One row of the server-side cart (GET /my/show_cart_data). */
export interface ServerCartRow {
  product_id: number;
  quantity: number;
  name?: string;
  price?: string;
  [key: string]: unknown;
}

/** GET /my/show_cart_data?user_id= — server-side cart rows for the user. */
export function getCart(userId: number, token: string): Promise<ServerCartRow[]> {
  return apiFetch<OkData<ServerCartRow[]>>(
    `/my/show_cart_data${qs({ user_id: userId })}`,
    { token },
  ).then((json) => json.data ?? []);
}

/** POST /my/Add_cart — adds/merges items for the user (increments quantities). */
export function addCartItems(
  userId: number,
  items: CartItemInput[],
  token: string,
): Promise<unknown> {
  return apiSend("/my/Add_cart", { json: { user_id: userId, items }, token });
}

/** PUT /my/cart/edit/{productId} — absolute quantity per product; 0 removes it. */
export function updateCartItem(
  productId: number,
  userId: number,
  quantity: number,
  token: string,
): Promise<unknown> {
  return apiSend(`/my/cart/edit/${productId}`, {
    method: "PUT",
    json: { user_id: userId, quantity },
    token,
  });
}

/** POST /my/updateQuantity — update by cart row id. */
export function updateCartQuantity(
  cartId: number,
  quantity: number,
  token: string,
): Promise<unknown> {
  return apiSend("/my/updateQuantity", {
    json: { cart_id: cartId, quantity },
    token,
  });
}

/** DELETE /my/cart/delete/{productId} — removes the product from the cart. */
export function removeCartItem(
  productId: number,
  userId: number,
  token: string,
): Promise<OkData<unknown>> {
  return apiSend(`/my/cart/delete/${productId}`, {
    method: "DELETE",
    json: { user_id: userId },
    token,
  });
}

// ---------- Wishlist ----------

/** GET /my/show_wishlist?user_id= — paginator inside `data`. */
export async function getWishlist(
  userId: number,
  token: string,
): Promise<WishlistPayload | null> {
  const json = await apiFetch<OkData<WishlistPayload>>(
    `/my/show_wishlist${qs({ user_id: userId })}`,
    { token },
  );
  return json.data ?? null;
}

/** POST /my/addToWishlist */
export function addWishlistItem(
  userId: number,
  productId: number,
  token: string,
): Promise<OkData<unknown>> {
  return apiSend("/my/addToWishlist", {
    json: { user_id: userId, product_id: productId },
    token,
  });
}

/** DELETE /my/removeFromWishlist */
export function removeWishlistItem(
  userId: number,
  productId: number,
  token: string,
): Promise<OkData<unknown>> {
  return apiSend("/my/removeFromWishlist", {
    method: "DELETE",
    json: { user_id: userId, product_id: productId },
    token,
  });
}
