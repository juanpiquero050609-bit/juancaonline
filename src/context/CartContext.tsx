"use client";
import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantId?: string | null;
  variantLabel?: string | null;
  priceCents: number;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  remove: (key: string) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  count: number;
  subtotalCents: number;
};

const keyOf = (i: Pick<CartItem, "productId" | "variantId">) => `${i.productId}::${i.variantId ?? ""}`;
const CartContext = createContext<CartContextType | null>(null);
const STORAGE_KEY = "juancarlitos-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, loaded]);

  const value = useMemo<CartContextType>(() => {
    const add: CartContextType["add"] = (item, qty = 1) =>
      setItems((prev) => {
        const key = keyOf(item);
        const existing = prev.find((i) => keyOf(i) === key);
        if (existing)
          return prev.map((i) => (keyOf(i) === key ? { ...i, quantity: i.quantity + qty } : i));
        return [...prev, { ...item, quantity: qty }];
      });
    const remove = (key: string) => setItems((p) => p.filter((i) => keyOf(i) !== key));
    const setQty = (key: string, qty: number) =>
      setItems((p) =>
        qty <= 0 ? p.filter((i) => keyOf(i) !== key) : p.map((i) => (keyOf(i) === key ? { ...i, quantity: qty } : i))
      );
    const clear = () => setItems([]);
    return {
      items,
      add,
      remove,
      setQty,
      clear,
      count: items.reduce((a, i) => a + i.quantity, 0),
      subtotalCents: items.reduce((a, i) => a + i.priceCents * i.quantity, 0),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
export const cartItemKey = (i: Pick<CartItem, "productId" | "variantId">) => keyOf(i);
