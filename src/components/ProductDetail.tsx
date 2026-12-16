"use client";
import Image from "next/image";
import { useMemo, useState } from "react";
import { ShoppingCart, Minus, Plus, Check, ZoomIn } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice, discountPercent } from "@/lib/utils";
import { buildWhatsAppLink, buildProductQuestionMessage } from "@/lib/whatsapp";
import { whatsappNumberClient, SITE_URL } from "@/lib/config";
import RatingStars from "./RatingStars";
import { WhatsAppIcon } from "./WhatsAppFloat";
import WishlistButton from "./WishlistButton";

type Variant = { id: string; label: string; color?: string | null; size?: string | null; priceCents?: number | null; stock: number };
type Product = {
  id: string; name: string; slug: string; shortDesc?: string | null; description?: string | null;
  specs?: string | null; priceCents: number; compareAtCents?: number | null; stock: number;
  rating: number; reviewCount: number;
  images: { url: string; alt?: string | null }[]; variants: Variant[];
};

export default function ProductDetail({ product, currency = "USD" }: { product: Product; currency?: string }) {
  const { add } = useCart();
  const [imageIdx, setImageIdx] = useState(0);
  const [variantId, setVariantId] = useState<string>(product.variants[0]?.id ?? "");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const unitPrice = variant?.priceCents ?? product.priceCents;
  const availableStock = variant ? variant.stock : product.stock;
  const pct = discountPercent(unitPrice, product.compareAtCents);
  const specs = useMemo(() => {
    try { return product.specs ? (JSON.parse(product.specs) as Record<string, string>) : {}; } catch { return {}; }
  }, [product.specs]);

  const waLink = buildWhatsAppLink(
    whatsappNumberClient,
    buildProductQuestionMessage(product.name, `${SITE_URL}/producto/${product.slug}`)
  );

  const handleAdd = () => {
    add({
      productId: product.id, slug: product.slug, name: product.name,
      image: product.images[0]?.url ?? "",
      variantId: variant?.id ?? null, variantLabel: variant?.label ?? null,
      priceCents: unitPrice,
    }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const currentImage = product.images[imageIdx];

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Galería con zoom al pasar el cursor */}
      <div>
        <div
          className="relative aspect-square cursor-zoom-in overflow-hidden rounded-3xl bg-white shadow-card"
          onMouseEnter={() => setZoomed(true)}
          onMouseLeave={() => setZoomed(false)}
          onMouseMove={onMouseMove}
        >
          {currentImage && (
            <Image
              src={currentImage.url}
              alt={currentImage.alt ?? product.name}
              fill priority sizes="(max-width:1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-300"
              style={{ transform: zoomed ? "scale(1.9)" : "scale(1)", transformOrigin: origin }}
            />
          )}
          {pct > 0 && <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">-{pct}%</span>}
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">
            <ZoomIn size={14} /> Pasa el cursor para acercar
          </span>
        </div>
        {product.images.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {product.images.map((im, i) => (
              <button key={im.url} onClick={() => setImageIdx(i)} aria-label={`Foto ${i + 1}`} className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl ring-2 transition ${i === imageIdx ? "ring-brand" : "ring-transparent opacity-70 hover:opacity-100"}`}>
                <Image src={im.url} alt={im.alt ?? product.name} fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div>
        <h1 className="text-2xl font-extrabold leading-tight sm:text-3xl">{product.name}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <RatingStars rating={product.rating} size={17} />
          <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
          <span>· {product.reviewCount} valoraciones</span>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-black text-brand-dark">{formatPrice(unitPrice, currency)}</span>
          {product.compareAtCents ? (
            <>
              <span className="text-lg text-slate-400 line-through">{formatPrice(product.compareAtCents, currency)}</span>
              {pct > 0 && <span className="rounded-full bg-red-50 px-2.5 py-1 text-sm font-bold text-red-600">Ahorras {pct}%</span>}
            </>
          ) : null}
        </div>

        <p className={`mt-2 text-sm font-semibold ${availableStock > 0 ? "text-emerald-600" : "text-red-500"}`}>
          {availableStock > 0 ? (availableStock <= 5 ? `¡Date prisa! Solo quedan ${availableStock} en stock` : "En stock · envío listo") : "Agotado por ahora"}
        </p>

        {product.shortDesc && <p className="mt-4 leading-relaxed text-slate-600">{product.shortDesc}</p>}

        {product.variants.length > 0 && (
          <fieldset className="mt-6">
            <legend className="text-sm font-bold">Variante: <span className="font-semibold text-brand">{variant?.label}</span></legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id} onClick={() => setVariantId(v.id)} disabled={v.stock === 0}
                  className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${v.id === variantId ? "bg-brand text-white ring-brand" : "bg-white ring-slate-200 hover:ring-brand"} disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-4 flex items-end gap-3">
          <WishlistButton productId={product.id} className="text-slate-400 hover:text-red-500" />
          <span className="ml-auto text-xs text-slate-400">{availableStock > 0 ? "En stock" : "Agotado"}</span>
        </div>

        <div className="mt-6 flex flex-wrap items-stretch gap-3">
          <div className="inline-flex items-center rounded-xl bg-white ring-1 ring-slate-200" aria-label="Cantidad">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2 hover:text-brand" aria-label="Reducir cantidad"><Minus size={17} /></button>
            <span className="w-10 text-center font-bold">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(Math.max(availableStock, 1), q + 1))} className="px-3 py-2 hover:text-brand" aria-label="Aumentar cantidad"><Plus size={17} /></button>
          </div>
          <button
            onClick={handleAdd} disabled={availableStock === 0}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-red-600 px-6 py-3 font-bold text-white shadow transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-8"
          >
            {added ? <><Check size={19} /> ¡Añadido al carrito!</> : <><ShoppingCart size={19} /> Añadir al carrito</>}
          </button>
        </div>

        <a
          href={waLink} target="_blank" rel="noopener noreferrer"
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-wa px-6 py-3 font-bold text-white shadow transition hover:bg-wa-dark sm:w-auto sm:px-8"
        >
          <WhatsAppIcon size={20} /> Preguntar por este producto
        </a>
        <p className="mt-2 text-xs text-slate-400">Te responderemos por WhatsApp con disponibilidad, pago y entrega.</p>

        {Object.keys(specs).length > 0 && (
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-3 rounded-2xl bg-white p-5 shadow-card">
            {Object.entries(specs).map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {product.description && (
        <div className="rounded-2xl bg-white p-6 shadow-card lg:col-span-2">
          <h2 className="text-lg font-extrabold">Descripción</h2>
          <p className="mt-2 leading-relaxed text-slate-600">{product.description}</p>
        </div>
      )}
    </div>
  );
}
