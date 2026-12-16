"use client";
import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";

const inputCls = "rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand";

export default function BannersPage() {
  const [items, setItems] = useState<{ id: string; title: string; subtitle: string | null; image: string; linkUrl: string | null; ctaLabel: string | null; sortOrder: number; active: boolean }[]>([]);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [image, setImage] = useState("");
  const [link, setLink] = useState("");
  const [cta, setCta] = useState("");
  const [sort, setSort] = useState("0");

  useEffect(() => { load(); }, []);
  async function load() { const r = await fetch("/api/admin/banners", { cache: "no-store" }); setItems(await r.json()); }
  async function create() {
    if (!title || !image) return;
    await fetch("/api/admin/banners", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, subtitle: subtitle || null, image, linkUrl: link || null, ctaLabel: cta || null, sortOrder: parseInt(sort) || 0, active: true }) });
    setTitle(""); setSubtitle(""); setImage(""); setLink(""); setCta(""); setSort("0"); load();
  }
  async function del(id: string) { await fetch("/api/admin/banners", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }); load(); }
  async function toggle(id: string, cur: boolean) { await fetch("/api/admin/banners", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, active: !cur }) }); load(); }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold">Banners / Carrusel</h2>
          <p className="text-sm text-slate-500">Imágenes destacadas del Home.</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Nuevo banner</h3>
          <div className="grid gap-3 sm:grid-cols-4 items-end">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título" className={inputCls} />
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Subtítulo" className={inputCls} />
            <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="URL de imagen" className={inputCls} />
            <input type="number" value={sort} onChange={(e) => setSort(e.target.value)} placeholder="Orden" className={inputCls} />
            <button onClick={create} className="rounded-xl bg-gradient-to-r from-brand to-red-600 px-4 py-2 font-bold text-white shadow transition hover:opacity-90">Agregar</button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Enlace (opcional)" className={inputCls} />
            <input value={cta} onChange={(e) => setCta(e.target.value)} placeholder="Texto botón" className={inputCls} />
          </div>
        </div>
        <div className="rounded-2xl bg-white shadow-card overflow-hidden">
          <div className="divide-y divide-slate-100">
            {items.map((b) => (
              <div key={b.id} className="px-5 py-4 flex items-center justify-between group hover:bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 shrink-0 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center">
                    <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{b.title}</div>
                    <div className="text-xs text-slate-500">{b.subtitle ?? ""} · orden {b.sortOrder}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${b.active ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-red-50 text-red-700 border border-red-200"}`}>{b.active ? "Activo" : "Inactivo"}</span>
                  <button onClick={() => toggle(b.id, b.active)} className="p-1.5 text-slate-400 hover:text-brand">{b.active ? "Desactivar" : "Activar"}</button>
                  <button onClick={() => del(b.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">Eliminar</button>
                </div>
              </div>
            ))}
            {items.length === 0 && <div className="px-5 py-8 text-center text-sm text-slate-500">No hay banners.</div>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
