import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getProductBySlug, productInclude } from "@/lib/products";
import { getCurrency, SITE_URL, SITE_NAME } from "@/lib/config";
import { formatPrice } from "@/lib/utils";
import ProductDetail from "@/components/ProductDetail";
import ProductCard from "@/components/ProductCard";
import RatingStars from "@/components/RatingStars";
import TrackRecentlyViewed from "@/components/TrackRecentlyViewed";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await prisma.product.findUnique({ where: { slug: params.slug }, select: { name: true, shortDesc: true, images: { take: 1 } } });
  if (!product) return { title: "Producto no encontrado" };
  const url = `${SITE_URL}/producto/${params.slug}`;
  return {
    title: product.name,
    description: product.shortDesc ?? `${product.name} en ${SITE_NAME}. Pide por WhatsApp.`,
    alternates: { canonical: url },
    openGraph: {
      title: product.name, description: product.shortDesc ?? undefined, url, type: "website",
      images: product.images[0] ? [{ url: product.images[0].url }] : undefined,
    },
  };
}

export default async function ProductoPage({ params }: { params: { slug: string } }) {
  const [product, currency] = await Promise.all([getProductBySlug(params.slug), getCurrency()]);
  if (!product || !product.active) notFound();

  const related = await prisma.product.findMany({
    where: { active: true, categoryId: product.categoryId, NOT: { id: product.id } },
    include: productInclude,
    take: 4,
    orderBy: { soldCount: "desc" },
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDesc ?? product.name,
    image: product.images.map((i) => i.url),
    url: `${SITE_URL}/producto/${product.slug}`,
    sku: product.sku ?? product.id,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    aggregateRating: product.reviewCount > 0 ? { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount } : undefined,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/producto/${product.slug}`,
      priceCurrency: currency,
      price: (product.priceCents / 100).toFixed(2),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="py-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TrackRecentlyViewed slug={product.slug} />

      <nav aria-label="Ruta" className="mb-5 flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="hover:text-brand">Inicio</Link> <span>/</span>
        <Link href={`/catalogo?category=${product.category.slug}`} className="hover:text-brand">{product.category.name}</Link> <span>/</span>
        <span className="font-medium text-ink">{product.name}</span>
      </nav>

      <ProductDetail
        product={{
          id: product.id, name: product.name, slug: product.slug, shortDesc: product.shortDesc,
          description: product.description, specs: product.specs, priceCents: product.priceCents,
          compareAtCents: product.compareAtCents, stock: product.stock, rating: product.rating,
          reviewCount: product.reviewCount, images: product.images, variants: product.variants,
        }}
        currency={currency}
      />

      {/* Reseñas */}
      <section className="mt-10 rounded-2xl bg-white p-6 shadow-card" aria-label="Valoraciones y reseñas">
        <h2 className="text-lg font-extrabold">Valoraciones y reseñas</h2>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-3xl font-black">{product.rating ? product.rating.toFixed(1) : "—"}</span>
          <span>
            <RatingStars rating={product.rating} size={18} />
            <span className="block text-sm text-slate-500">{product.reviewCount} valoraciones</span>
          </span>
        </div>
        {product.reviews.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">Todavía no hay reseñas. ¡Sé el primero en opinar tras tu compra!</p>
        ) : (
          <ul className="mt-5 divide-y divide-slate-100">
            {product.reviews.map((r) => (
              <li key={r.id} className="py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-light text-sm font-bold text-brand-dark">
                    {(r.user?.name ?? r.author).charAt(0).toUpperCase()}
                  </span>
                  <span className="font-semibold">{r.user?.name ?? r.author}</span>
                  <RatingStars rating={r.rating} size={14} />
                  <span className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString("es-ES")}</span>
                </div>
                {r.title && <p className="mt-2 font-semibold">{r.title}</p>}
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{r.comment}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-extrabold sm:text-2xl">Productos relacionados</h2>
          <p className="text-sm text-slate-500">También en {product.category.name} · desde {formatPrice(Math.min(...related.map((r) => r.priceCents)), currency)}</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} currency={currency} />)}
          </div>
        </section>
      )}
    </div>
  );
}
