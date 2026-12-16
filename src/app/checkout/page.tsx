"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShoppingCart, Loader2, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";
import { WhatsAppIcon } from "@/components/WhatsAppFloat";

const inputCls = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotalCents, clear } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", address: "", notes: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <ShoppingCart size={52} className="mx-auto text-slate-300" />
        <h1 className="mt-4 text-2xl font-extrabold">Tu carrito está vacío</h1>
        <p className="mt-1 text-slate-500">Añade productos antes de finalizar tu pedido.</p>
        <Link href="/catalogo" className="mt-6 inline-block rounded-full bg-brand px-7 py-3 font-bold text-white hover:bg-brand-dark">Ver catálogo</Link>
      </div>
    );
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name,
          customerPhone: form.phone,
          deliveryAddress: form.address,
          notes: form.notes || undefined,
          items: items.map((i) => ({ productId: i.productId, variantId: i.variantId ?? null, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No pudimos registrar el pedido.");
      // 1) Abrir WhatsApp con el mensaje prellenado del pedido ya registrado en BD
      if (data.whatsappUrl) window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
      clear();
      router.push(`/pedido-confirmado/${data.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">Finalizar pedido</h1>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
        <ShieldCheck size={16} className="text-emerald-500" />
        Sin registro: compleción tus datos y confirma por WhatsApp.
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-card">
          <div className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-bold">Nombre completo *</label>
              <input id="name" required value={form.name} onChange={set("name")} placeholder="Juan Pérez" className={inputCls} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-bold">Teléfono (WhatsApp) *</label>
              <input id="phone" required type="tel" value={form.phone} onChange={set("phone")} placeholder="+53 5XXX XXXX" className={inputCls} autoComplete="tel" />
            </div>
            <div>
              <label htmlFor="address" className="mb-1.5 block text-sm font-bold">Dirección o zona de entrega *</label>
              <input id="address" required value={form.address} onChange={set("address")} placeholder="Calle, número, municipio / zona" className={inputCls} autoComplete="street-address" />
            </div>
            <div>
              <label htmlFor="notes" className="mb-1.5 block text-sm font-bold">Notas <span className="font-normal text-slate-400">(opcional)</span></label>
              <textarea id="notes" value={form.notes} onChange={set("notes")} rows={3} placeholder="Horario preferido, referencias, etc." className={inputCls} />
            </div>
          </div>

          {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}

          <button
            type="submit" disabled={loading}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-wa py-4 text-base font-bold text-white shadow transition hover:bg-wa-dark disabled:opacity-60 sm:w-auto sm:px-10"
          >
            {loading ? <Loader2 size={20} className="animate-spin" /> : <WhatsAppIcon size={21} />}
            {loading ? "Registrando pedido…" : "Pedir por WhatsApp"}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Al pulsar, tu pedido se guarda con el estado <strong>“Pendiente de pago”</strong> y se abre WhatsApp con el detalle para coordinar el pago y la entrega.
          </p>
        </form>

        <aside className="rounded-2xl bg-white p-6 shadow-card lg:sticky lg:top-40" aria-label="Resumen del pedido">
          <h2 className="font-extrabold">Tu pedido</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {items.map((i) => (
              <li key={`${i.productId}-${i.variantId ?? ""}`} className="flex justify-between gap-3">
                <span className="text-slate-600">
                  {i.quantity} × {i.name}
                  {i.variantLabel && <span className="block text-xs text-slate-400">{i.variantLabel}</span>}
                </span>
                <span className="shrink-0 font-semibold">{formatPrice(i.priceCents * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-slate-100 pt-3">
            <span className="font-bold">Total</span>
            <span className="text-lg font-extrabold">{formatPrice(subtotalCents)}</span>
          </div>
          <p className="mt-2 text-xs text-slate-400">El envío se confirma por WhatsApp según tu zona.</p>
        </aside>
      </div>
    </div>
  );
}
