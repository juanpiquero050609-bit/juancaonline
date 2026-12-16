"use client";
import Link from "next/link";
import Image from "next/image";
import { Trash2, Minus, Plus, ShoppingCart, ArrowRight, Heart } from "lucide-react";
import { useCart, cartItemKey } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CarritoPage() {
  const { items, setQty, remove, subtotalCents, count } = useCart();

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <ShoppingCart size={56} className="mx-auto text-slate-300" />
        <h1 className="mt-4 text-2xl font-extrabold">Tu carrito está vacío</h1>
        <p className="mt-1 text-slate-500">Explora el catálogo y añade tus productos favoritos.</p>
        <Link href="/catalogo" className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand to-red-600 px-7 py-3 font-bold text-white transition hover:opacity-90">
          Seguir comprando <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  return (
    <div className="py-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Carrito ({count})</h1>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <ul className="divide-y divide-slate-100 rounded-2xl bg-white shadow-card">
          {items.map((item) => {
            const key = cartItemKey(item);
            return (
              <li key={key} className="flex gap-4 p-4 sm:p-5">
                <Link href={`/producto/${item.slug}`} className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                  {item.image && <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/producto/${item.slug}`} className="font-semibold leading-snug hover:text-brand">{item.name}</Link>
                  {item.variantLabel && <p className="mt-0.5 text-sm text-slate-500">{item.variantLabel}</p>}
                  <p className="mt-1 text-sm text-slate-400">{formatPrice(item.priceCents)} c/u</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center rounded-lg ring-1 ring-slate-200">
                      <button onClick={() => setQty(key, item.quantity - 1)} className="px-2.5 py-1.5 hover:text-brand" aria-label="Reducir"><Minus size={15} /></button>
                      <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                      <button onClick={() => setQty(key, item.quantity + 1)} className="px-2.5 py-1.5 hover:text-brand" aria-label="Aumentar"><Plus size={15} /></button>
                    </span>
                    <button onClick={() => remove(key)} className="inline-flex items-center gap-1 text-sm font-medium text-red-500 hover:underline">
                      <Trash2 size={15} /> Quitar
                    </button>
                    <button className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-brand" aria-label="Guardar para después">
                      <Heart size={15} /> Guardar
                    </button>
                  </div>
                </div>
                <p className="shrink-0 font-extrabold">{formatPrice(item.priceCents * item.quantity)}</p>
              </li>
            );
          })}
        </ul>

        <aside className="rounded-2xl bg-white p-6 shadow-card lg:sticky lg:top-40" aria-label="Resumen">
          <h2 className="text-lg font-extrabold">Resumen</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Subtotal</dt><dd className="font-semibold">{formatPrice(subtotalCents)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Envío</dt><dd className="font-semibold text-emerald-600">A coordinar</dd></div>
            <div className="flex justify-between border-t border-slate-100 pt-3 text-base">
              <dt className="font-bold">Total estimado</dt><dd className="font-extrabold">{formatPrice(subtotalCents)}</dd>
            </div>
          </dl>
          <Link href="/checkout" className="mt-5 block rounded-xl bg-gradient-to-r from-brand to-red-600 py-3.5 text-center font-bold text-white transition hover:opacity-90">
            Finalizar pedido
          </Link>
          <Link href="/catalogo" className="mt-3 block text-center text-sm font-semibold text-brand hover:underline">Seguir comprando</Link>
          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            El pago y la entrega se coordinan por WhatsApp tras registrar tu pedido. Sin registro obligatorio.
          </p>
        </aside>
      </div>
    </div>
  );
}
