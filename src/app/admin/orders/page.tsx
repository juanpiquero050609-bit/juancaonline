"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import AdminLayout from "@/components/admin/AdminLayout";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Search, RefreshCw, Phone, Printer } from "lucide-react";
import { buildWhatsAppLink } from "@/lib/whatsapp";

type OrderRow = {
  id: string;
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  totalCents: number;
  currency: string;
  status: string;
  createdAt: string;
  items: { name: string; variantLabel: string | null; quantity: number; unitPriceCents: number }[];
};

const STATUS_OPTIONS = [
  "PENDIENTE_PAGO",
  "PAGADO",
  "EN_PREPARACION",
  "ENVIADO",
  "ENTREGADO",
  "CANCELADO",
] as const;

function statusLabel(s: string) { return s.replace(/_/g, " "); }

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, [filter, search]);

  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("status", filter);
      if (search) params.set("q", search);
      const res = await fetch(`/api/admin/orders?${params}`, { cache: "no-store" });
      if (!res.ok) throw new Error("Error al cargar pedidos");
      setOrders(await res.json());
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudieron cargar los pedidos");
    } finally {
      setLoading(false);
    }
  }

  const filtered = orders.filter((o) => {
    if (filter !== "all" && o.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return o.customerName.toLowerCase().includes(q) || o.customerPhone.includes(q) || String(o.orderNumber).includes(q);
    }
    return true;
  });

  async function setStatus(id: string, status: string, current: string) {
    if (status === current) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || "No se pudo actualizar el estado");
      }
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error al actualizar");
    } finally {
      setLoading(false);
    }
  }

  const columns: Column<OrderRow>[] = [
    { key: "orderNumber", label: "Pedido", render: (_, r) => <Link href={`/admin/orders/${r.id}`} className="font-bold text-brand hover:underline">#{r.orderNumber}</Link> },
    { key: "customerName", label: "Cliente" },
    { key: "customerPhone", label: "Teléfono" },
    { key: "totalCents", label: "Total", render: (_, r) => formatPrice(r.totalCents, r.currency) },
    { key: "createdAt", label: "Fecha", render: (_, r) => new Date(r.createdAt).toLocaleDateString("es-ES") },
    {
      key: "status",
      label: "Estado",
      render: (_, r) => (
        <select
          value={r.status}
          onChange={(e) => setStatus(r.id, e.target.value, r.status)}
          disabled={loading}
          className="text-xs rounded border border-slate-200 bg-white px-2 py-1 outline-none focus:border-brand"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{statusLabel(s)}</option>
          ))}
        </select>
      ),
    },
    {
      key: "actions",
      label: "",
      render: (_, r) => (
        <div className="flex items-center gap-2">
          <a
            href={`https://wa.me/${r.customerPhone.replace(/\D/g, "")}?text=${encodeURIComponent("Hola " + r.customerName + ", te escribo por tu pedido #" + r.orderNumber + " de JuanCarlitos Online.")}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Contactar por WhatsApp"
            className="p-1.5 text-wa hover:text-wa-dark"
          >
            <Phone size={16} />
          </a>
          <a
            href={`/admin/orders/${r.id}/print`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Imprimir comprobante"
            className="p-1.5 text-slate-500 hover:text-brand"
          >
            <Printer size={16} />
          </a>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-extrabold">Pedidos</h2>
          <p className="text-sm text-slate-500">Gestiona estados, contacta a clientes e imprime comprobantes.</p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente, teléfono o #pedido"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand w-64"
          />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand">
            <option value="all">Todos los estados</option>
            {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{statusLabel(s)}</option>)}
          </select>
          <button onClick={load} disabled={loading} className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50" title="Refrescar">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white shadow-card overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={15} />
      </div>

      <div className="mt-6 rounded-2xl bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Estado del stock</h3>
        <p className="text-sm text-slate-600">
          Los pedidos se crean con estado <strong>Pendiente de pago</strong> y el stock se reserva al registrar el pedido.
          Al marcar un pedido como <strong>Cancelado</strong> se devuelve el stock al producto/variante. Al confirmar el
          pago o avanzar el estado, el stock permanece reservado. Esto evita sobreventa mientras se coordina el pago por
          WhatsApp.
        </p>
      </div>
    </AdminLayout>
  );
}
