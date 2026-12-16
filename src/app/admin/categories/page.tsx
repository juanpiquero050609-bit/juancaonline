"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Trash2, Edit3 } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

const inputCls = "rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand w-full";

export default function CategoriesPage() {
  const [items, setItems] = useState<{ id: string; name: string; slug: string; active: boolean; sortOrder: number }[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sort, setSort] = useState("0");
  const [editing, setEditing] = useState<string | null>(null);
  const [en, setEn] = useState("");
  const [es, setEs] = useState("");
  const [ss, setSs] = useState("");

  useEffect(() => { load(); }, []);
  async function load() { const r = await fetch("/api/admin/categories", { cache: "no-store" }); setItems(await r.json()); }

  async function create() {
    if (!name || !slug) return;
    await fetch("/api/admin/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, slug, active: true, sortOrder: parseInt(sort) || 0 }) });
    setName(""); setSlug(""); setSort("0"); load();
  }
  async function update() {
    if (!editing || !en) return;
    await fetch("/api/admin/categories", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: editing, name: en, slug: es, active: true, sortOrder: parseInt(ss) || 0 }) });
    setEditing(null); setEn(""); setEs(""); setSs(""); load();
  }
  async function del(id: string) {
    if (!confirm("¿Eliminar categoría? Los productos de esta categoría quedan sin categoría.")) return;
    await fetch("/api/admin/categories", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    load();
  }
  async function toggle(id: string, cur: boolean) {
    await fetch("/api/admin/categories", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, active: !cur }) });
    load();
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold">Categorías</h2>
            <p className="text-sm text-slate-500">Organiza el catálogo en categorías.</p>
          </div>
          <Link href="/admin/products/new" className="text-sm font-medium text-brand hover:underline">Ir a productos</Link>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Nueva categoría</h3>
          <div className="grid gap-3 sm:grid-cols-4 items-end">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" className={inputCls} />
            <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug" className={inputCls} />
            <input type="number" value={sort} onChange={(e) => setSort(e.target.value)} placeholder="Orden" className={inputCls} />
            <button onClick={create} className="rounded-xl bg-gradient-to-r from-brand to-red-600 px-4 py-2 font-bold text-white shadow transition hover:opacity-90">Agregar</button>
          </div>
        </div>

        <div className="rounded-2xl bg-white shadow-card overflow-hidden">
          <div className="divide-y divide-slate-100">
            {items.map((c) => (
              <div key={c.id} className="px-5 py-4 flex items-center justify-between group hover:bg-slate-50/50">
                {editing === c.id ? (
                  <div className="flex-1 grid gap-2 sm:grid-cols-4 items-end">
                    <input value={en} onChange={(e) => setEn(e.target.value)} className={inputCls} />
                    <input value={es} onChange={(e) => setEs(e.target.value)} className={inputCls} />
                    <input type="number" value={ss} onChange={(e) => setSs(e.target.value)} className={inputCls} />
                    <div className="flex gap-2"><button onClick={update} className="text-sm font-bold text-brand">Guardar</button><button onClick={() => setEditing(null)} className="text-sm text-slate-400">Cancelar</button></div>
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="text-sm font-medium">{c.name} <span className="text-xs text-slate-400">/{c.slug}</span></div>
                      <div className="text-xs text-slate-500">Orden {c.sortOrder} · {c.active ? "Activa" : "Inactiva"}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => toggle(c.id, c.active)} className="p-1.5 text-slate-400 hover:text-brand text-xs">{c.active ? "Desactivar" : "Activar"}</button>
                      <button onClick={() => { setEditing(c.id); setEn(c.name); setEs(c.slug); setSs(String(c.sortOrder)); }} className="p-1.5 text-brand hover:bg-brand-light rounded" aria-label="Editar"><Edit3 size={16} /></button>
                      <button onClick={() => del(c.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" aria-label="Eliminar"><Trash2 size={16} /></button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {items.length === 0 && <div className="px-5 py-8 text-center text-sm text-slate-500">No hay categorías.</div>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
