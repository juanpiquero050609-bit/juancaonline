"use client";
import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { Trash2 } from "lucide-react";

const inputCls = "rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand w-full";

export default function BrandsPage() {
  const [items, setItems] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  useEffect(() => { load(); }, []);
  async function load() { const r = await fetch("/api/admin/brands", { cache: "no-store" }); setItems(await r.json()); }
  async function create() {
    if (!name || !slug) return;
    await fetch("/api/admin/brands", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, slug }) });
    setName(""); setSlug(""); load();
  }
  async function del(id: string) {
    if (!confirm("¿Eliminar marca?")) return;
    await fetch("/api/admin/brands", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    load();
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold">Marcas</h2>
          <p className="text-sm text-slate-500">Marcas de los productos del catálogo.</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Nueva marca</h3>
          <div className="flex gap-3 items-end">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" className={inputCls} />
            <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="ej. samsung" className={inputCls} />
            <button onClick={create} className="rounded-xl bg-gradient-to-r from-brand to-red-600 px-4 py-2 font-bold text-white shadow transition hover:opacity-90">Agregar</button>
          </div>
        </div>
        <div className="rounded-2xl bg-white shadow-card overflow-hidden">
          <div className="divide-y divide-slate-100">
            {items.map((b) => (
              <div key={b.id} className="px-5 py-4 flex items-center justify-between group hover:bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600 shrink-0">{b.name.charAt(0).toUpperCase()}</span>
                  <div className="text-sm font-medium">{b.name}</div>
                  <div className="text-xs text-slate-400">{b.slug}</div>
                </div>
                <button onClick={() => del(b.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" aria-label="Eliminar marca"><Trash2 size={16} /></button>
              </div>
            ))}
            {items.length === 0 && <div className="px-5 py-8 text-center text-sm text-slate-500">No hay marcas.</div>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
