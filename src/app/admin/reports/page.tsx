import Link from "next/link";
import { Download } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

export default function ReportsPage() {
  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold">Reportes</h2>
          <p className="text-sm text-slate-500">Exporta datos de la tienda a CSV.</p>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Pedidos</h3>
              <p className="text-sm text-slate-600">Listado completo de pedidos con cliente, fecha, estado, total y productos.</p>
            </div>
            <a href="/api/admin/reports" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-red-600 px-5 py-2.5 font-bold text-white shadow transition hover:opacity-90">
              <Download size={18} /> Exportar pedidos a CSV
            </a>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-card">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">Próximos reportes</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>• Ventas por período (día/semana/mes)</li>
            <li>• Productos más vendidos y rotación de inventario</li>
            <li>• Pedidos por estado y pendientes de pago</li>
            <li>• Clientes más recurrentes</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}
