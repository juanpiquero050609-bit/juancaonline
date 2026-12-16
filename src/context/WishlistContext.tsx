"use client";
import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { useAuth } from "@/components/AuthBar";

type WishlistContextType = {
  items: string[]; // productIds
  add: (productId: string) => void;
  remove: (productId: string) => void;
  toggle: (productId: string) => void;
  contains: (productId: string) => boolean;
  count: number;
};

const STORAGE_KEY = "juancarlitos-wishlist-v1";
const WishlistContext = createContext<WishlistContextType | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  const contains = useCallback((pid: string) => items.includes(pid), [items]);

  useEffect(() => {
    if (!isAuthenticated) {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setItems(JSON.parse(raw));
      } catch {}
      setLoaded(true);
      return;
    }
    (async () => {
      try {
        const res = await fetch("/api/wishlist", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setItems(data.map((i: any) => i.productId));
        }
      } catch {}
      setLoaded(true);
    })();
  }, [isAuthenticated]);

  useEffect(() => {
    if (!loaded || isAuthenticated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, loaded, isAuthenticated]);

  const add = useCallback((productId: string) => {
    if (contains(productId)) return;
    setItems((prev) => [...prev, productId]);
    if (!isAuthenticated) return;
    (async () => {
      try {
        await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
      } catch {}
    })();
  }, [contains, isAuthenticated]);

  const remove = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i !== productId));
    if (!isAuthenticated) return;
    (async () => {
      try {
        await fetch(`/api/wishlist/${productId}`, { method: "DELETE" });
      } catch {}
    })();
  }, [isAuthenticated]);

  const toggle = useCallback((productId: string) => {
    if (contains(productId)) remove(productId);
    else add(productId);
  }, [contains, add, remove]);

  const value: WishlistContextType = { items, add, remove, toggle, contains, count: items.length };
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist debe usarse dentro de <WishlistProvider>");
  return ctx;
}
