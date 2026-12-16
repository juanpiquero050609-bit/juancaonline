"use client";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatPrice, discountPercent } from "@/lib/utils";
import RatingStars from "./RatingStars";
import WishlistButton from "./WishlistButton";

type ProductLike = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
  compareAtCents?: number | null;
  rating: number;
  reviewCount: number;
  stock: number;
  images: { url: string; alt?: string | null }[];
  category?: { name: string; slug: string } | null;
  variants?: { id: string; label: string; priceCents?: number | null; stock: number }[];
};

export default function ProductCard({ product, currency = "USD" }: { product: ProductLike; currency?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const img = product.images[0]?.url ?? "";
  const pct = discountPercent(product.priceCents, product.compareAtCents);
  const defaultVariant = product.variants?.[0];

  const handleAdd = () => {
    add({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: img,
      variantId: defaultVariant?.id ?? null,
      variantLabel: defaultVariant?.label ?? null,
      priceCents: defaultVariant?.priceCents ?? product.priceCents,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition hover:shadow-soft hover:-translate-y-0.5">
      {pct > 0 && (
        <span className="absolute left-3 top-3 z-10 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold text-white">
          -{pct}%
        </span>
      )}
      <WishlistButton productId={product.id} className="text-slate-400 hover:text-red-500" />
      <Link href={`/producto/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-slate-100">
          {img && (
            <Image
              src={img}
              alt={product.images[0]?.alt ?? product.name}
              fill
              sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {product.category && (
          <Link href={`/catalogo?category=${product.category.slug}`} className="text-[11px] font-semibold uppercase tracking-wide text-brand">
            {product.category.name}
          </Link>
        )}
        <Link href={`/producto/${product.slug}`} className="line-clamp-2 min-h-[2.5rem] font-medium leading-snug hover:text-brand">
          {product.name}
        </Link>
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <RatingStars rating={product.rating} size={14} />
          <span>({product.reviewCount})</span>
        </span>
        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-extrabold">{formatPrice(product.priceCents, currency)}</span>
          {product.compareAtCents ? (
            <span className="text-sm text-slate-400 line-through">{formatPrice(product.compareAtCents, currency)}</span>
          ) : null}
        </div>
        <p className={`text-xs font-medium ${product.stock > 0 ? "text-emerald-600" : "text-red-500"}`}>
          {product.stock > 0 ? (product.stock <= 5 ? `¡Solo quedan ${product.stock}!` : "En stock") : "Agotado"}
        </p>
        <button
          onClick={handleAdd}
          disabled={product.stock === 0}
          className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShoppingCart size={16} /> {added ? "¡Añadido! ✓" : "Añadir al carrito"}
        </button>
      </div>
    </article>
  );
}
