import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppLink, buildOrderMessage } from "@/lib/whatsapp";
import { getWhatsAppNumber } from "@/lib/config";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PedidoConfirmadoPage({ params }: { params: { number: string } }) {
  const orderNumber = parseInt(params.number, 10);
  const order = Number.isFinite(orderNumber)
    ? await prisma.order.findUnique({ where: { orderNumber }, include: { items: true } })
    : null;
  const whatsapp = await getWhatsAppNumber();
  const retryLink = order
    ? buildWhatsAppLink(
        whatsapp,
        buildOrderMessage({
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          deliveryAddress: order.deliveryAddress,
          items: order.items,
          totalCents: order.totalCents,
          notes: order.notes,
          currency: order.currency,
        })
      )
    : null;

  return (
    <div className="mx-auto max-w-2xl py-14 text-center">
      <CheckCircle2 size={72} className="mx-auto text-emerald-500" />
      <h1 className="mt-4 text-3xl font-extrabold">¡Pedido registrado!</h1>
      <p className="mt-2 text-lg font-semibold text-brand-dark">Pedido #{params.number}</p>
      <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
        Tu pedido fue registrado. Te atenderemos por WhatsApp para coordinar el pago y la entrega.
      </p>

      {order && (
        <div className="mt-8 rounded-2xl bg-white p-6 text-left shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="font-extrabold">Resumen del pedido</h2>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">Pendiente de pago</span>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-3">
                <span>{i.quantity} × {i.name}{i.variantLabel ? ` (${i.variantLabel})` : ""} — {formatPrice(i.unitPriceCents, order.currency)} c/u</span>
                <span className="font-semibold">{formatPrice(i.unitPriceCents * i.quantity, order.currency)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-slate-100 pt-3 text-right text-lg font-extrabold">
            Total: {formatPrice(order.totalCents, order.currency)}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {order.customerName} · {order.customerPhone} · {order.deliveryAddress}
          </p>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {retryLink && (
          <a href={retryLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-wa px-7 py-3 font-bold text-white transition hover:bg-wa-dark">
            Abrir WhatsApp de nuevo
          </a>
        )}
        <Link href="/catalogo" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-brand to-red-600 px-7 py-3 font-bold text-white transition hover:opacity-90">
          Seguir comprando <ArrowRight size={18} />
        </Link>
      </div>
      <p className="mt-4 text-xs text-slate-400">
        Si WhatsApp no se abrió automáticamente, pulsa “Abrir WhatsApp de nuevo”. Tu pedido ya quedó guardado.
      </p>
    </div>
  );
}
