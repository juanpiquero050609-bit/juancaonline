"use client";
import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";

type Review = { id: string; author: string; rating: number; title: string | null; comment: string; approved: boolean; createdAt: string; product: { name: string } };

export default function ReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);

  async function load() { const r = await fetch("/api/admin/reviews", { cache: "no-store" }); setItems(await r.json()); }
  useEffect(() => { load(); }, []);

  async function toggle(id: string, cur: boolean) {
    await fetch("/api/admin/reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, approved: !cur }) });
    setItems(items.map((i) => i.id === id ? { ...i, approved: !cur } : i));
  }
  async function del(id: string) {
    if (!confirm("¿Eliminar reseña?")) return;
    await fetch("/api/admin/reviews", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    setItems(items.filter((i) => i.id !== id));
  }

  const stars = (n: number) => "?".repeat(Math.round(n)) + "?".repeat(5 - Math.round(n));

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold">Reseñas</h2>
          <p className="text-sm text-slate-500">Modera las valoraciones de los productos antes de publicarlas.</p>
        </div>
        <div className="rounded-2xl bg-white shadow-card overflow-hidden">
          <div className="divide-y divide-slate-100">
            {items.map((r) => (
              <div key={r.id} className="px-5 py-4 flex items-center justify-between group hover:bg-slate-50/50 gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-amber-500 font-bold text-sm">{stars(r.rating)}</span>
                    <span className="text-xs text-slate-400 ml-auto">{r.author}</span>
                  </div>
                  <div className="text-sm font-medium mt-1">{r.title ?? "(sin título)"}</div>
                  <div className="text-sm text-slate-600 mt-1 line-clamp-2">{r.comment}</div>
                  <div className="text-xs text-slate-400 mt-2">{r.product?.name}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input type="checkbox" checked={r.approved} onChange={() => toggle(r.id, r.approved)} className="accent-brand" />
                    {r.approved ? "Aprobada" : "Oculta"}
                  </label>
                  <button onClick={() => del(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded">Eliminar</button>
                </div>
              </div>
            ))}
            {items.length === 0 && <div className="px-5 py-8 text-center text-sm text-slate-500">No hay reseñas.</div>}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
