"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { Product } from "./types";

export interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clear: () => void;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
}

const STORAGE_KEY = "richa_cart_v1";
const EMPTY: CartItem[] = [];

/**
 * localStorage-backed cart store.
 *
 * Server and the first (hydration) client render both see EMPTY via
 * getServerSnapshot, so HTML matches. After hydration React calls
 * getSnapshot, which loads the persisted cart once — no hydration error.
 * Mutations go through commit(), which persists and notifies listeners,
 * so no state is ever set inside an effect.
 */
let cache: CartItem[] = EMPTY;
let loadedFromStorage = false;
const listeners = new Set<() => void>();

function readStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as CartItem[];
    }
  } catch {
    // ignore corrupt storage
  }
  return EMPTY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CartItem[] {
  if (!loadedFromStorage && typeof window !== "undefined") {
    loadedFromStorage = true;
    cache = readStorage();
  }
  return cache;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function commit(next: CartItem[]) {
  cache = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
  for (const listener of listeners) listener();
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [isOpen, setOpen] = useState(false);

  const addItem = useCallback((product: Product, quantity = 1) => {
    const prev = getSnapshot();
    const existing = prev.find((i) => i.product.id === product.id);
    if (existing) {
      commit(
        prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i,
        ),
      );
      return;
    }
    commit([...prev, { product, quantity }]);
  }, []);

  const removeItem = useCallback((productId: number) => {
    commit(getSnapshot().filter((i) => i.product.id !== productId));
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    const prev = getSnapshot();
    commit(
      quantity <= 0
        ? prev.filter((i) => i.product.id !== productId)
        : prev.map((i) =>
            i.product.id === productId ? { ...i, quantity } : i,
          ),
    );
  }, []);

  const clear = useCallback(() => commit([]), []);

  const { count, subtotal } = useMemo(() => {
    let c = 0;
    let s = 0;
    for (const item of items) {
      c += item.quantity;
      s += (item.product.selling_price ?? 0) * item.quantity;
    }
    return { count: c, subtotal: s };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      count,
      subtotal,
      addItem,
      removeItem,
      setQuantity,
      clear,
      isOpen,
      setOpen,
    }),
    [items, count, subtotal, addItem, removeItem, setQuantity, clear, isOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
