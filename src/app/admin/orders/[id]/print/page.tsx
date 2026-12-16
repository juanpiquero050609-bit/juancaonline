import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import PrintButton from "./PrintButton";

export const dynamic = "force-dynamic";

export default async function PrintPage({ params }: { params: { id: string } }) {
  const session: any = await getServerSession(authOptions as any);
  if (!session?.user || !["ADMIN", "EDITOR"].includes((session.user as any).role)) redirect("/auth/signin");

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: { include: { product: true, variant: true } } },
  });
  if (!order) notFound();

  return (
    <div className="p-8 sm:p-12 max-w-[210mm] mx-auto bg-white">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-red-600 text-white font-black text-lg">J</span>
          <h1 className="mt-1 text-xl font-extrabold">JuanCarlitos Online</h1>
          <p className="text-sm text-slate-500">Comprobante de pedido</p>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold">Pedido #{order.orderNumber}</div>
          <div className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString("es-ES")}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-8">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Cliente</h3>
          <p className="text-sm">{order.customerName}</p>
          <p className="text-sm text-slate-600">{order.customerPhone}</p>
          <p className="text-sm text-slate-600">{order.deliveryAddress}</p>
        </div>
        <div className="text-right">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Estado</h3>
          <p className="text-sm font-bold">{order.status.replace(/_/g, " ")}</p>
          <p className="text-sm text-slate-600 mt-2">Total: {formatPrice(order.totalCents, order.currency)}</p>
        </div>
      </div>

      <table className="w-full text-left mb-8 border-collapse">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="pb-3 text-xs font-bold text-slate-400 uppercase">Producto</th>
            <th className="pb-3 text-xs font-bold text-slate-400 uppercase text-right">Cant.</th>
            <th className="pb-3 text-xs font-bold text-slate-400 uppercase text-right">Precio c/u</th>
            <th className="pb-3 text-xs font-bold text-slate-400 uppercase text-right">Importe</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {order.items.map((i) => (
            <tr key={i.id} className="text-sm">
              <td className="py-3">{i.name}{i.variantLabel ? <span className="block text-xs text-slate-500 mt-0.5">{i.variantLabel}</span> : null}</td>
              <td className="py-3 text-right">{i.quantity}</td>
              <td className="py-3 text-right">{formatPrice(i.unitPriceCents, order.currency)}</td>
              <td className="py-3 text-right font-semibold">{formatPrice(i.unitPriceCents * i.quantity, order.currency)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-200 pt-4">
            <td className="text-right font-bold" colSpan={3}>Total</td>
            <td className="text-right text-lg font-extrabold">{formatPrice(order.totalCents, order.currency)}</td>
          </tr>
        </tfoot>
      </table>

      {order.notes && (
        <div className="rounded-xl bg-amber-50 p-4 mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-1">Notas del cliente</p>
          <p className="text-sm text-amber-800">{order.notes}</p>
        </div>
      )}

      <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between no-print">
        <PrintButton />
        <Link href={`/admin/orders/${order.id}`} className="text-sm font-medium text-brand hover:underline">Volver al pedido</Link>
      </div>
    </div>
  );
}
