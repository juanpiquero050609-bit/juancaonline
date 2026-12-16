import Link from "next/link";
import Image from "next/image";
import { Flame, Trophy, Sparkles, ArrowRight, ShieldCheck, Truck, MessageCircle } from "lucide-react";
import HeroCarousel from "@/components/HeroCarousel";
import ProductCard from "@/components/ProductCard";
import RecentlyViewed from "@/components/RecentlyViewed";
import { getHomeData } from "@/lib/products";
import { getCurrency, getSettings } from "@/lib/config";

export const dynamic = "force-dynamic";

function Section({
  id, title, icon, href, children,
}: {
  id?: string; title: string; icon: React.ReactNode; href: string; children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-12 scroll-mt-36">
      <div className="flex items-end justify-between gap-4">
        <h2 className="flex items-center gap-2 text-xl font-extrabold sm:text-2xl">
          <span className="text-brand">{icon}</span> {title}
        </h2>
        <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-brand hover:underline">
          Ver todo <ArrowRight size={16} />
        </Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">{children}</div>
    </section>
  );
}

const perks = [
  { icon: <MessageCircle size={22} />, title: "Pide por WhatsApp", text: "Sin registros obligatorios. Tu pedido queda registrado al instante." },
  { icon: <ShieldCheck size={22} />, title: "Compra segura", text: "Coordinamos el pago contigo antes de preparar tu pedido." },
  { icon: <Truck size={22} />, title: "Entrega coordinada", text: "Te confirmamos disponibilidad, pago y entrega por WhatsApp." },
];

export default async function HomePage() {
  const [{ banners, categories, deals, bestSellers, recommended }, currency, settings] = await Promise.all([
    getHomeData(),
    getCurrency(),
    getSettings(),
  ]);

  return (
    <div className="pb-4 pt-4 sm:pt-6">
      {settings.welcome_message && (
        <p className="mb-4 rounded-2xl bg-brand-light px-4 py-3 text-center text-sm font-medium text-brand-dark">
          {settings.welcome_message}
        </p>
      )}

      <HeroCarousel banners={banners} />

      {/* Ventajas */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {perks.map((p) => (
          <div key={p.title} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-card">
            <span className="rounded-xl bg-brand-light p-2.5 text-brand">{p.icon}</span>
            <span>
              <span className="block font-bold">{p.title}</span>
              <span className="mt-0.5 block text-sm text-slate-500">{p.text}</span>
            </span>
          </div>
        ))}
      </div>

      {/* Categorías destacadas */}
      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-extrabold sm:text-2xl">Categorías destacadas</h2>
          <Link href="/catalogo" className="inline-flex items-center gap-1 text-sm font-semibold text-brand hover:underline">
            Ver catálogo <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2 no-scrollbar sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:overflow-visible">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/catalogo?category=${c.slug}`}
              className="group w-36 shrink-0 overflow-hidden rounded-2xl bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-soft sm:w-auto"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                {c.image && <Image src={c.image} alt={c.name} fill sizes="(max-width:640px) 144px, 200px" className="object-cover transition duration-500 group-hover:scale-105" />}
              </div>
              <div className="p-3">
                <p className="font-bold leading-tight">{c.icon ? `${c.icon} ` : ""}{c.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{c._count.products} productos</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {deals.length > 0 && (
        <Section id="ofertas" title="Ofertas del día" icon={<Flame size={24} />} href="/catalogo?sort=price-asc">
          {deals.map((p) => <ProductCard key={p.id} product={p} currency={currency} />)}
        </Section>
      )}

      {bestSellers.length > 0 && (
        <Section id="mas-vendidos" title="Más vendidos" icon={<Trophy size={24} />} href="/catalogo?sort=relevance">
          {bestSellers.map((p) => <ProductCard key={p.id} product={p} currency={currency} />)}
        </Section>
      )}

      {recommended.length > 0 && (
        <Section id="recomendados" title="Recomendados para ti" icon={<Sparkles size={24} />} href="/catalogo?sort=rating">
          {recommended.map((p) => <ProductCard key={p.id} product={p} currency={currency} />)}
        </Section>
      )}

      <RecentlyViewed />
    </div>
  );
}
