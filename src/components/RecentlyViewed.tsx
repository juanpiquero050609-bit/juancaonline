"use client";
import { useEffect, useState } from "react";
import ProductCard from "./ProductCard";

type Mini = {
  id: string; name: string; slug: string; priceCents: number; compareAtCents?: number | null;
  rating: number; reviewCount: number; stock: number;
  images: { url: string; alt?: string | null }[]; category?: { name: string; slug: string } | null;
  variants?: { id: string; label: string; priceCents?: number | null; stock: number }[];
};

export default function RecentlyViewed() {
  const [products, setProducts] = useState<Mini[]>([]);

  useEffect(() => {
    let slugs: string[] = [];
    try { slugs = JSON.parse(localStorage.getItem("juancarlitos-recent") ?? "[]"); } catch {}
    if (!slugs.length) return;
    (async () => {
      try {
        const res = await fetch(`/api/products/search?slugs=${encodeURIComponent(slugs.join(","))}`);
        if (res.ok) {
          const data: Mini[] = await res.json();
          setProducts(slugs.map((s) => data.find((p) => p.slug === s)).filter(Boolean) as Mini[]);
        }
      } catch {}
    })();
  }, []);

  if (!products.length) return null;
  return (
    <section className="mt-12">
      <h2 className="text-xl font-extrabold sm:text-2xl">Vistos recientemente</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
