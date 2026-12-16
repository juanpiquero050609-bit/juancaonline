"use client";
import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";

const inputCls = "rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand";

export default function CouponsPage() {
  const [items, setItems] = useState<{ id: string; code: string; percentOff: number; amountOffCents: number; active: boolean; expiresAt: string | null }[]>([]);
  const [code, setCode] = useState("");
  const [pct, setPct] = useState("");
  const [amt, setAmt] = useState("");
  const [exp, setExp] = useState("");

  useEffect(() => { load(); }, []);
  async function load() { const r = await fetch("/api/admin/coupons", { cache: "no-store" }); setItems(await r.json()); }
  async function create() {
    if (!code) return;
    await fetch("/api/admin/coupons", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code: code.toUpperCase(), percentOff: parseInt(pct) || 0, amountOffCents: parseInt(amt) || 0, active: true, expiresAt: exp ? new Date(exp).toISOString() : null }) });
    setCode(""); setPct(""); setAmt(""); setExp(""); load();
  }
  async function del(id: string) { await fetch("/api/admin/coupons", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }); load(); }
  async function toggle(id: string, cur: boolean) { await fetch("/api/admin/coupons", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, active: !cur }) }); load(); }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold">Cupones de descuento</h2>
          <p className="text-sm text-slate-500">Códigos de descuento por porcentaje o monto fijo.</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Nuevo cupón</h3>
          <div className="grid gap-3 sm:grid-cols-5 items-end">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Código (BIENVENIDA10)" className={`${inputCls} uppercase`} />
            <input type="number" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="% desc." className={inputCls} />
            <input type="number" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="Monto $" className={inputCls} />
            <input type="date" value={exp} onChange={(e) => setExp(e.target.value)} className={inputCls} />
            <button onClick={create} className="rounded-xl bg-gradient-to-r from-brand to-red-600 px-4 py-2 font-bold text-white shadow transition hover:opacity-90">Agregar</button>
          </div>
          <p className="mt-2 text-xs text-slate-400">Usa uno solo: porcentaje o monto fijo.</p>
        </div>
        <div className="rounded-2xl bg-white shadow-card overflow-hidden">
          <div className="divide-y divide-slate-100">
            {items.map((c) => (
              <div key={c.id} className="px-5 py-4 flex items-center justify-between group hover:bg-slate-50/50">
                <div>
                  <div className="text-sm font-bold">{c.code}</div>
                  <div className="text-xs text-slate-500">{c.percentOff > 0 ? `-${c.percentOff}%` : `-$${(c.amountOffCents / 100).toFixed(2)}`} · {c.active ? "Activo" : "Inactivo"}{c.expiresAt ? ` · vence ${new Date(c.expiresAt).toLocaleDateString("es-ES")}` : ""}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${c.active ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}>{c.active ? "Activo" : "Inactivo"}</span>
                  <button onClick={() => toggle(c.id, c.active)} className="p-1.5 text-slate-400 hover:text-brand">{c.active ? "Desactivar" : "Activar"}</button>
                  <button onClick={() => del(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">Eliminar</button>
                </div>
              </div>
            ))}
            {items.length === 0 && <div className="px-5 py-8 text-center text-sm text-slate-500">No hay cupones.</div>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
