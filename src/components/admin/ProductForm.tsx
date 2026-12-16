"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, LayoutGrid } from "lucide-react";
import ImageUploader from "@/components/admin/ImageUploader";

type Variant = { id: string; label: string; color: string; size: string; priceCents: string; stock: string; sku: string };
type Image = { id: string; url: string };

export default function ProductForm({ initial }: { initial?: any }) {
  const router = useRouter();
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [brands, setBrands] = useState<{ id: string; name: string }[]>([]);
  const [submitLoading, setSubmitLoading] = useState(false);

  const [form, setForm] = useState({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    sku: initial?.sku ?? "",
    shortDesc: initial?.shortDesc ?? "",
    description: initial?.description ?? "",
    specs: initial?.specs ?? "",
    priceCents: initial?.priceCents ?? "",
    compareAtCents: initial?.compareAtCents ?? "",
    stock: initial?.stock ?? "",
    categoryId: initial?.categoryId ?? "",
    brandId: initial?.brandId ?? "",
    featured: initial?.featured ?? false,
    bestSeller: initial?.bestSeller ?? false,
    dealOfDay: initial?.dealOfDay ?? false,
    active: initial?.active ?? true,
  });
  const [images, setImages] = useState<Image[]>(initial?.images?.map((i: any) => ({ id: String(i.id), url: i.url })) ?? []);
  const [variants, setVariants] = useState<Variant[]>(initial?.variants?.map((v: any) => ({
    id: String(v.id), label: v.label ?? "", color: v.color ?? "", size: v.size ?? "",
    priceCents: v.priceCents != null ? String(v.priceCents) : "", stock: String(v.stock ?? ""), sku: v.sku ?? "",
  })) ?? []);

  useEffect(() => {
    (async () => {
      const [cs, bs] = await Promise.all([
        fetch("/api/admin/categories", { cache: "no-store" }).then((r) => r.json()),
        fetch("/api/admin/brands", { cache: "no-store" }).then((r) => r.json()),
      ]);
      setCategories(Array.isArray(cs) ? cs : []);
      setBrands(Array.isArray(bs) ? bs : []);
    })();
  }, []);

  const autoSlug = () => {
    const s = form.name
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    setForm((p) => ({ ...p, slug: s }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      const payload: any = {
        name: form.name,
        slug: form.slug,
        sku: form.sku || null,
        shortDesc: form.shortDesc || null,
        description: form.description || null,
        specs: form.specs || null,
        priceCents: parseInt(String(form.priceCents)) || 0,
        compareAtCents: form.compareAtCents ? parseInt(String(form.compareAtCents)) : null,
        stock: parseInt(String(form.stock)) || 0,
        featured: !!form.featured,
        bestSeller: !!form.bestSeller,
        dealOfDay: !!form.dealOfDay,
        active: !!form.active,
        categoryId: form.categoryId || undefined,
        brandId: form.brandId || null,
        images: { deleteMany: {}, create: images.map((img, i) => ({ url: img.url, sortOrder: i })) },
        variants: { deleteMany: {}, create: variants.map((v) => ({
          label: v.label, color: v.color || null, size: v.size || null,
          priceCents: v.priceCents ? parseInt(v.priceCents) : null,
          stock: parseInt(v.stock) || 0, sku: v.sku || null,
        })) },
      };

      const url = initial?.id ? `/api/admin/products/${initial.id}` : "/api/admin/products";
      const method = initial?.id ? "PATCH" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "No se pudo guardar");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      alert("No se pudo guardar el producto: " + (err instanceof Error ? err.message : "error"));
    } finally {
      setSubmitLoading(false);
    }
  };

  const addVariant = () => setVariants([...variants, { id: String(Date.now()), label: "", color: "", size: "", priceCents: "", stock: "", sku: "" }]);
  const removeVariant = (id: string) => setVariants(variants.filter((v) => v.id !== id));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/admin/products" className="text-sm font-medium text-brand hover:underline flex items-center gap-1">
          <LayoutGrid size={16} /> Volver a productos
        </Link>
        <button type="submit" form="product-form" disabled={submitLoading} className="rounded-xl bg-gradient-to-r from-brand to-red-600 px-5 py-2.5 font-bold text-white shadow transition hover:opacity-90 disabled:opacity-60">
          {submitLoading ? "Guardando" : "Guardar producto"}
        </button>
      </div>

      <form id="product-form" onSubmit={handleSubmit} className="rounded-2xl bg-white p-6 shadow-card space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <label className="block text-sm font-bold mb-1.5">Nombre del producto *</label>
            <input value={form.name} onChange={(e) => { setForm((p) => ({ ...p, name: e.target.value })); autoSlug(); }} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Slug (URL amigable)</label>
            <input value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">SKU</label>
            <input value={form.sku} onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Categoría</label>
            <select value={form.categoryId} onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand">
              <option value="">Ninguna</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Marca</label>
            <select value={form.brandId} onChange={(e) => setForm((p) => ({ ...p, brandId: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand">
              <option value="">Ninguna</option>
              {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Precio (centavos) *</label>
            <input type="number" value={form.priceCents} onChange={(e) => setForm((p) => ({ ...p, priceCents: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Precio tachado (centavos)</label>
            <input type="number" value={form.compareAtCents} onChange={(e) => setForm((p) => ({ ...p, compareAtCents: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Stock base</label>
            <input type="number" value={form.stock} onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
          </div>
          <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[["featured", "Destacado"], ["bestSeller", "Más vendido"], ["dealOfDay", "Oferta del día"], ["active", "Activo"]].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2">
                <input type="checkbox" checked={(form as any)[key]} onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.checked }))} className="w-4 h-4 accent-brand" />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold mb-1.5">Descripción corta</label>
          <textarea value={form.shortDesc} onChange={(e) => setForm((p) => ({ ...p, shortDesc: e.target.value }))} rows={2} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1.5">Descripción completa</label>
          <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} rows={4} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-sm font-bold mb-1.5">Especificaciones (JSON)</label>
          <textarea value={form.specs} onChange={(e) => setForm((p) => ({ ...p, specs: e.target.value }))} rows={3} placeholder='{"Material":"...","Peso":"..."}' className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand font-mono text-xs" />
        </div>

        <ImageUploader images={images} setImages={setImages} />

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-bold">Variantes (talla/color/stock/precio)</label>
            <button type="button" onClick={addVariant} className="text-xs font-semibold text-brand hover:underline flex items-center gap-1"><Plus size={14} /> Añadir variante</button>
          </div>
          <div className="grid gap-3">
            {variants.map((v) => (
              <div key={v.id} className="grid grid-cols-1 sm:grid-cols-7 gap-3 items-end">
                <input value={v.label} onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, label: e.target.value } : x))} placeholder="Negro · M" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
                <input value={v.color} onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, color: e.target.value } : x))} placeholder="Color" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
                <input value={v.size} onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, size: e.target.value } : x))} placeholder="Talla" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
                <input type="number" value={v.priceCents} onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, priceCents: e.target.value } : x))} placeholder="Precio ¢" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
                <input type="number" value={v.stock} onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, stock: e.target.value } : x))} placeholder="Stock" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
                <input value={v.sku} onChange={(e) => setVariants(variants.map((x) => x.id === v.id ? { ...x, sku: e.target.value } : x))} placeholder="SKU" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand" />
                <button type="button" onClick={() => removeVariant(v.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded"><Trash2 size={16} /></button>
              </div>
            ))}
            {variants.length === 0 && <p className="text-xs text-slate-400">Opcional: deja vacío si no usas variantes.</p>}
          </div>
        </div>
      </form>
    </div>
  );
}
