import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import AdminLayout from "@/components/admin/AdminLayout";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { Phone, Printer, ChevronLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user || !["ADMIN", "EDITOR"].includes((session.user as any).role)) {
    redirect("/auth/signin");
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      items: { include: { product: { include: { images: { take: 1, orderBy: { sortOrder: "asc" } } } }, variant: true } },
      user: true,
    },
  });
  if (!order) notFound();

  const customerPhone = order.customerPhone.replace(/\D/g, "");
  const whatsappMsg = `Hola ${order.customerName}, te escribo por tu pedido #${order.orderNumber} en JuanCarlitos Online. Estado actual: ${order.status.replace(/_/g, " ")}. Total: ${formatPrice(order.totalCents, order.currency)}. ¿En qué puedo ayudarte?`;
  const whatsappUrl = buildWhatsAppLink(customerPhone, whatsappMsg);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
            <ChevronLeft size={16} /> Volver a pedidos
          </Link>
          <div className="flex gap-2">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-wa px-4 py-2.5 text-sm font-bold text-white shadow transition hover:bg-wa-dark">
              <Phone size={18} /> Contactar cliente
            </a>
            <a href={`/admin/orders/${order.id}/print`} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-slate-50">
              <Printer size={18} className="mr-2" /> Imprimir
            </a>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Resumen */}
          <div className="lg:col-span-2 rounded-2xl bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Pedido #{order.orderNumber}</h2>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              <dt className="text-slate-500">Cliente</dt>
              <dd className="font-medium">{order.customerName}</dd>
              <dt className="text-slate-500">Teléfono</dt>
              <dd className="font-medium">{order.customerPhone}</dd>
              <dt className="text-slate-500">Correo</dt>
              <dd className="font-medium text-slate-600">{order.customerEmail ?? "—"}</dd>
              <dt className="text-slate-500">Dirección</dt>
              <dd className="col-span-2 font-medium">{order.deliveryAddress}</dd>
              <dt className="text-slate-500">Estado</dt>
              <dd>
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusStyle(order.status)}`}>
                  {order.status.replace(/_/g, " ")}
                </span>
              </dd>
              <dt className="text-slate-500">Fecha</dt>
              <dd className="font-medium text-slate-600">{new Date(order.createdAt).toLocaleString("es-ES")}</dd>
              <dt className="text-slate-500">Moneda</dt>
              <dd className="font-medium">{order.currency}</dd>
              {order.notes && (
                <>
                  <dt className="text-slate-500">Notas</dt>
                  <dd className="col-span-2 text-sm text-slate-600">{order.notes}</dd>
                </>
              )}
            </dl>
          </div>

          {/* Items + total */}
          <div className="lg:col-span-2 rounded-2xl bg-white p-5 shadow-card">
            <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Productos</h2>
            <div className="divide-y divide-slate-100">
              {order.items.map((i) => (
                <div key={i.id} className="pt-4 pb-3 flex gap-3">
                  <div className="w-14 h-14 shrink-0 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center">
                    <img src={i.product.images?.[0]?.url ?? ""} alt={i.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{i.name}</div>
                    {i.variantLabel && <div className="text-xs text-slate-500">{i.variantLabel}</div>}
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <div className="text-sm font-semibold">{formatPrice(i.unitPriceCents, order.currency)} c/u</div>
                    <div className="text-sm text-slate-500">{i.quantity} x</div>
                  </div>
                  <div className="text-right font-bold">{formatPrice(i.unitPriceCents * i.quantity, order.currency)}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between">
              <span className="text-sm font-bold">Total</span>
              <span className="text-lg font-extrabold">{formatPrice(order.totalCents, order.currency)}</span>
            </div>
          </div>
        </div>

        {/* Cambiar estado */}
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Cambiar estado</h2>
          <select
            defaultValue={order.status}
            onChange={(e) => {
              if (confirm(`¿Cambiar el pedido #${order.orderNumber} a "${e.target.value.replace(/_/g, " ")}"?`)) {
                fetch(`/api/admin/orders/${order.id}/status`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: order.id, status: e.target.value }),
                }).then(async (r) => {
                  if (r.ok) location.reload();
                  else alert((await r.json()).error || "Error al actualizar");
                });
              }
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand w-64"
          >
            {["PENDIENTE_PAGO", "PAGADO", "EN_PREPARACION", "ENVIADO", "ENTREGADO", "CANCELADO"].map((s) => (
              <option key={s} value={s} selected={s === order.status}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <p className="mt-3 text-xs text-slate-400">
            Al marcar como <strong>Cancelado</strong> se devuelve el stock al producto/variante. Al salir de Cancelado se intenta reservar el stock de nuevo.
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}

function statusStyle(s: string) {
  const map: Record<string, string> = {
    PENDIENTE_PAGO: "bg-amber-50 text-amber-700 border border-amber-200",
    PAGADO: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    EN_PREPARACION: "bg-blue-50 text-blue-700 border border-blue-200",
    ENVIADO: "bg-indigo-50 text-indigo-700 border border-indigo-200",
    ENTREGADO: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    CANCELADO: "bg-red-50 text-red-700 border border-red-200",
  };
  return map[s] ?? "bg-slate-100 text-slate-600 border border-slate-200";
}
