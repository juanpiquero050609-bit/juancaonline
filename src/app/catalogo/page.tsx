import Link from "next/link";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { getCatalogFilters, getCatalogList } from "@/lib/products";
import { getCurrency } from "@/lib/config";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Catálogo", description: "Explora todo el catálogo de JuanCarlitos Online con filtros por categoría, marca y precio." };

type SP = { q?: string; category?: string; brand?: string; maxPrice?: string; inStock?: string; sort?: string; page?: string };

function buildHref(base: SP, overrides: Partial<SP>): string {
  const params = new URLSearchParams();
  const merged = { ...base, ...overrides };
  Object.entries(merged).forEach(([k, v]) => { if (v) params.set(k, v); });
  return `/catalogo${params.toString() ? `?${params}` : ""}`;
}

export default async function CatalogoPage({ searchParams }: { searchParams: SP }) {
  const [{ categories, brands }, currency] = await Promise.all([getCatalogFilters(), getCurrency()]);
  const maxPriceCents = searchParams.maxPrice ? Math.round(parseFloat(searchParams.maxPrice) * 100) : undefined;
  const { products, total, page, totalPages } = await getCatalogList({
    q: searchParams.q,
    category: searchParams.category,
    brand: searchParams.brand,
    maxPriceCents: Number.isFinite(maxPriceCents) ? maxPriceCents : undefined,
    inStock: searchParams.inStock === "1",
    sort: searchParams.sort,
    page: searchParams.page ? parseInt(searchParams.page) : 1,
  });

  const activeCategory = categories.find((c) => c.slug === searchParams.category);
  const title = searchParams.q ? `Resultados para “${searchParams.q}”` : activeCategory ? activeCategory.name : "Catálogo";

  const filterInput = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-brand";

  return (
    <div className="py-6">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">{total} producto{total === 1 ? "" : "s"}</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Filtros */}
        <aside className="h-fit rounded-2xl bg-white p-5 shadow-card lg:sticky lg:top-40" aria-label="Filtros">
          <form method="get" className="space-y-5">
            {searchParams.q && <input type="hidden" name="q" value={searchParams.q} />}
            <div>
              <label htmlFor="f-category" className="text-sm font-bold">Categoría</label>
              <select id="f-category" name="category" defaultValue={searchParams.category ?? ""} className={filterInput}>
                <option value="">Todas</option>
                {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-brand" className="text-sm font-bold">Marca</label>
              <select id="f-brand" name="brand" defaultValue={searchParams.brand ?? ""} className={filterInput}>
                <option value="">Todas</option>
                {brands.map((b) => <option key={b.id} value={b.slug}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-max" className="text-sm font-bold">Precio máximo ({currency})</label>
              <input id="f-max" name="maxPrice" type="number" min="0" step="1" placeholder="Ej. 100" defaultValue={searchParams.maxPrice ?? ""} className={filterInput} />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="inStock" value="1" defaultChecked={searchParams.inStock === "1"} className="h-4 w-4 accent-orange-600" />
              Solo en stock
            </label>
            <div>
              <label htmlFor="f-sort" className="text-sm font-bold">Ordenar por</label>
              <select id="f-sort" name="sort" defaultValue={searchParams.sort ?? "relevance"} className={filterInput}>
                <option value="relevance">Relevancia</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="new">Novedades</option>
                <option value="rating">Mejor valorados</option>
              </select>
            </div>
            <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-brand to-red-600 py-2.5 text-sm font-bold text-white transition hover:opacity-90">
              Aplicar filtros
            </button>
            {(searchParams.category || searchParams.brand || searchParams.maxPrice || searchParams.inStock || searchParams.q) && (
              <Link href="/catalogo" className="block text-center text-sm font-semibold text-brand hover:underline">Limpiar filtros</Link>
            )}
          </form>
        </aside>

        {/* Resultados */}
        <div>
          {products.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl bg-white px-6 py-16 text-center shadow-card">
              <SearchX size={48} className="text-slate-300" />
              <p className="mt-4 text-lg font-bold">No encontramos productos con esos criterios</p>
              <p className="mt-1 text-sm text-slate-500">Prueba con otra búsqueda o limpia los filtros.</p>
              <Link href="/catalogo" className="mt-5 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">Ver todo el catálogo</Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {products.map((p) => <ProductCard key={p.id} product={p} currency={currency} />)}
              </div>
              {totalPages > 1 && (
                <nav className="mt-8 flex items-center justify-center gap-2" aria-label="Paginación">
                  <Link
                    href={buildHref(searchParams, { page: String(page - 1) })}
                    aria-disabled={page <= 1}
                    className={`inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-card ${page <= 1 ? "pointer-events-none opacity-40" : "hover:text-brand"}`}
                  >
                    <ChevronLeft size={16} /> Anterior
                  </Link>
                  <span className="px-2 text-sm font-medium text-slate-500">Página {page} de {totalPages}</span>
                  <Link
                    href={buildHref(searchParams, { page: String(page + 1) })}
                    aria-disabled={page >= totalPages}
                    className={`inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold shadow-card ${page >= totalPages ? "pointer-events-none opacity-40" : "hover:text-brand"}`}
                  >
                    Siguiente <ChevronRight size={16} />
                  </Link>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
