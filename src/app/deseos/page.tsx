"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useWishlist } from "@/context/WishlistContext";
import { formatPrice } from "@/lib/utils";
import WishlistButton from "@/components/WishlistButton";
import { Trash2 } from "lucide-react";

export default function WishlistPage() {
  const { items, remove } = useWishlist();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!items.length) {
      setProducts([]);
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const res = await fetch(`/api/products/by-ids?ids=${items.join(",")}`, { cache: "no-store" });
        const data = await res.json();
        setProducts(data);
      } catch {}
      setLoading(false);
    })();
  }, [items]);

  if (loading) {
    return (
      <div className="py-16 text-center">
        <p className="text-slate-500">Cargando lista de deseos…</p>
      </div>
    );
  }

  return (
    <div className="py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold">Lista de deseos</h1>
        <p className="text-sm text-slate-500">{products.length} producto{products.length !== 1 ? "s" : ""}</p>
      </div>

      {products.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-slate-500">Tu lista de deseos está vacía.</p>
          <p className="mt-2 text-sm text-slate-400">Añade productos con el corazón desde cualquier página de producto.</p>
          <Link href="/catalogo" className="mt-6 inline-block rounded-full bg-gradient-to-r from-brand to-red-600 px-7 py-3 font-bold text-white hover:opacity-90">
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <div key={p.id} className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-soft">
              <WishlistButton productId={p.id} className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-1.5" />
              <Link href={`/producto/${p.slug}`} className="block">
                <div className="relative aspect-square overflow-hidden bg-slate-100">
                  {p.images?.[0]?.url && (
                    <Image src={p.images[0].url} alt={p.name} fill sizes="200px" className="object-cover transition duration-500 group-hover:scale-105" />
                  )}
                </div>
              </Link>
              <div className="flex flex-1 flex-col gap-1.5 p-4">
                {p.category && (
                  <Link href={`/catalogo?category=${p.category.slug}`} className="text-[11px] font-semibold uppercase tracking-wide text-brand">
                    {p.category.name}
                  </Link>
                )}
                <Link href={`/producto/${p.slug}`} className="line-clamp-2 min-h-[2.5rem] font-medium leading-snug hover:text-brand">{p.name}</Link>
                <div className="mt-auto flex items-baseline gap-2 pt-1">
                  <span className="text-lg font-extrabold">{formatPrice(p.priceCents)}</span>
                  {p.compareAtCents && <span className="text-sm text-slate-400 line-through">{formatPrice(p.compareAtCents)}</span>}
                </div>
                <button onClick={() => remove(p.id)} className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={16} /> Quitar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
