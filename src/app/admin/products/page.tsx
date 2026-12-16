"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import AdminLayout from "@/components/admin/AdminLayout";
import { DataTable, Column } from "@/components/admin/DataTable";
import { Search, Plus, Trash2, Edit3, Eye, RefreshCw } from "lucide-react";

type PRow = {
  id: string;
  name: string;
  slug: string;
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
  soldCount: number;
  rating: number;
  reviewCount: number;
  active: boolean;
  featured: boolean;
  bestSeller: boolean;
  dealOfDay: boolean;
  category: { name: string } | null;
  brand: { name: string } | null;
  images: { url: string }[];
};

export default function ProductsPage() {
  const [products, setProducts] = useState<PRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products", { cache: "no-store" });
      if (!res.ok) throw new Error("Error al cargar productos");
      setProducts(await res.json());
    } catch (err) {
      alert(err instanceof Error ? err.message : "No se pudieron cargar los productos");
    } finally {
      setLoading(false);
    }
  }

  const filtered = products.filter((p) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.slug.includes(q);
  });

  async function toggleActive(id: string, current: boolean) {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: !current }) });
      if (!res.ok) throw new Error();
      load();
    } catch {
      alert("No se pudo actualizar el producto");
      setLoading(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("¿Eliminar este producto? Esta acción no se deshace.")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      load();
    } catch {
      alert("No se pudo eliminar el producto");
      setLoading(false);
    }
  }

  const columns: Column<PRow>[] = [
    { key: "name", label: "Producto", render: (_, r) => <Link href={`/producto/${r.slug}`} target="_blank" rel="noopener noreferrer" className="font-medium text-brand hover:underline">{r.name}</Link> },
    { key: "category", label: "Categoría", render: (_, r) => r.category?.name ?? "—" },
    { key: "brand", label: "Marca", render: (_, r) => r.brand?.name ?? "—" },
    { key: "priceCents", label: "Precio", render: (_, r) => formatPrice(r.priceCents) },
    { key: "stock", label: "Stock", render: (_, r) => (r.stock <= 0 ? <span className="text-red-600 font-bold">Agotado</span> : String(r.stock)) },
    { key: "active", label: "Estado", render: (_, r) => (r.active ? <span className="text-emerald-600 font-semibold">Activo</span> : <span className="text-red-600 font-semibold">Inactivo</span>) },
    {
      key: "actions",
      label: "",
      render: (_, r) => (
        <div className="flex items-center gap-2">
          <Link href={`/admin/products/${r.id}/edit`} className="p-1.5 text-brand hover:text-brand-dark" title="Editar"><Edit3 size={16} /></Link>
          <button onClick={() => toggleActive(r.id, r.active)} className={`p-1.5 rounded ${r.active ? "text-emerald-600 hover:bg-emerald-50" : "text-red-600 hover:bg-red-50"}`} title={r.active ? "Desactivar" : "Activar"}>
            <Eye size={16} />
          </button>
          <button onClick={() => remove(r.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded" title="Eliminar"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-xl font-extrabold">Productos</h2>
          <p className="text-sm text-slate-500">Catálogo, precios, stock y ofertas.</p>
        </div>
        <Link href="/admin/products/new" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand to-red-600 px-4 py-2.5 text-sm font-bold text-white shadow transition hover:opacity-90">
          <Plus size={17} /> Nuevo producto
        </Link>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar producto…" className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand w-64" />
        <button onClick={load} disabled={loading} className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50" title="Refrescar">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="rounded-2xl bg-white shadow-card overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={15} />
      </div>
    </AdminLayout>
  );
}
