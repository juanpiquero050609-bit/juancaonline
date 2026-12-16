"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";

export default function CustomersPage() {
  const [users, setUsers] = useState<{ id: string; name: string; email: string; role: string; phone: string | null; createdAt: string; _count: { orders: number } }[]>([]);

  useEffect(() => {
    (async () => {
      const r = await fetch("/api/admin/customers", { cache: "no-store" });
      setUsers(await r.json());
    })();
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold">Clientes</h2>
          <p className="text-sm text-slate-500">Usuarios registrados y su actividad.</p>
        </div>
        <div className="rounded-2xl bg-white shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-b border-slate-100">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Cliente</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Correo</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Teléfono</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 text-right">Pedidos</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Desde</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3 text-sm text-slate-600">{u.name}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{u.phone ?? "—"}</td>
                    <td className="px-4 py-3 text-sm font-medium text-right">{u._count.orders}</td>
                    <td className="px-4 py-3 text-sm text-slate-600">{new Date(u.createdAt).toLocaleDateString("es-ES")}</td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">No hay clientes registrados.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
