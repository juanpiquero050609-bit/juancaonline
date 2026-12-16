import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import AdminLayout from "@/components/admin/AdminLayout";
import { StatCard } from "@/components/admin/StatCard";
import { Package, Users } from "lucide-react";

export const dynamic = "force-dynamic";

async function getStats() {
  const now = new Date();
  const sevenDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);

  const [totalAgg, pending, customers, topProducts, recent, daily] = await Promise.all([
    prisma.order.aggregate({ _sum: { totalCents: true }, where: { status: { not: "CANCELADO" } } }),
    prisma.order.count({ where: { status: "PENDIENTE_PAGO" } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.findMany({ orderBy: { soldCount: "desc" }, take: 5, include: { images: { take: 1 } } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { orderNumber: true, customerName: true, totalCents: true, status: true, createdAt: true, currency: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { totalCents: true, createdAt: true },
    }),
  ]);

  const revenue = totalAgg._sum.totalCents ?? 0;
  const salesByDay: Record<string, number> = {};
  daily.forEach((o) => {
    const d = o.createdAt.toISOString().slice(0, 10);
    salesByDay[d] = (salesByDay[d] ?? 0) + o.totalCents;
  });
  const labels = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const series = labels.map((d) => salesByDay[d] ?? 0);
  const max = Math.max(...series, 1);

  return { revenue, pending, customers, topProducts, recent, labels, series, max };
}

function statusColor(status: string) {
  const map: Record<string, string> = {
    PENDIENTE_PAGO: "bg-amber-50 text-amber-700 border border-amber-200",
    PAGADO: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    EN_PREPARACION: "bg-blue-50 text-blue-700 border border-blue-200",
    ENVIADO: "bg-indigo-50 text-indigo-700 border border-indigo-200",
    ENTREGADO: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    CANCELADO: "bg-red-50 text-red-700 border border-red-200",
  };
  return map[status] ?? "bg-slate-100 text-slate-600 border border-slate-200";
}

export default async function AdminDashboard() {
  const { revenue, pending, customers, topProducts, recent, labels, series, max } = await getStats();
  const totalFormatted = formatPrice(Math.round(revenue));

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-extrabold">Dashboard</h2>
            <p className="text-sm text-slate-500">Resumen de tu tienda JuanCarlitos Online</p>
          </div>
          <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-red-600 px-4 py-2.5 text-sm font-bold text-white shadow transition hover:opacity-90">
            <Package size={17} /> Nuevo producto
          </Link>
        </div>

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Ventas del mes" value={totalFormatted} />
          <StatCard title="Pedidos pendientes" value={pending} subtitle="por atender" trend={{ up: pending > 0, label: `${pending} pendiente${pending !== 1 ? "s" : ""}` }} />
          <StatCard title="Clientes registrados" value={customers} trend={{ up: true, label: "clientes" }} />
          <StatCard title="Productos activos" value={topProducts.length} subtitle="en el catálogo" />
        </div>

        {/* Gráfico de ventas últimos 7 días */}
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Ventas últimos 7 días</h3>
          <div className="flex items-end gap-2 h-32">
            {labels.map((label, i) => {
              const h = Math.max((series[i] / max) * 100, 8);
              return (
                <div key={label} className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="w-full bg-gradient-to-t from-brand to-red-600 rounded-t-sm" style={{ height: `${h}%` }} />
                  <span className="text-[10px] text-slate-400">{label.slice(5)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-400 text-right">Total: {formatPrice(Math.round(series.reduce((a, b) => a + b, 0)))} en el período.</p>
        </div>

        {/* Productos más vendidos */}
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Productos más vendidos</h3>
            <Link href="/admin/products?sort=sold" className="text-xs font-semibold text-brand hover:underline">Ver todos</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {topProducts.map((p) => (
              <div key={p.id} className="flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden mb-1">
                  <img src={p.images?.[0]?.url ?? ""} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <div className="text-center text-[11px] leading-snug text-slate-600">{p.name}</div>
                <div className="text-xs font-bold text-brand">{formatPrice(p.priceCents)}</div>
                <div className="text-[10px] text-slate-400">{p.soldCount} vendidos</div>
              </div>
            ))}
          </div>
        </div>

        {/* Pedidos recientes */}
        <div className="rounded-2xl bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Pedidos recientes</h3>
            <Link href="/admin/orders" className="text-xs font-semibold text-brand hover:underline">Ver todos</Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recent.map((o) => (
              <div key={o.orderNumber} className="px-5 py-4 flex items-center justify-between group hover:bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-light text-xs font-bold text-brand-dark shrink-0">#{o.orderNumber}</div>
                  <div>
                    <div className="text-sm font-medium text-ink">{o.customerName}</div>
                    <div className="text-xs text-slate-500">{new Date(o.createdAt).toLocaleDateString("es-ES")}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-ink">{formatPrice(o.totalCents, o.currency)}</div>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${statusColor(o.status)}`}>{o.status.replace(/_/g, " ")}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
