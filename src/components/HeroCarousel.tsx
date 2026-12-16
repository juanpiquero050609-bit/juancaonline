"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Banner = { id: string; title: string; subtitle?: string | null; image: string; linkUrl?: string | null; ctaLabel?: string | null };

export default function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const next = useCallback(() => setIndex((i) => (banners.length ? (i + 1) % banners.length : 0)), [banners.length]);
  const prev = () => setIndex((i) => (banners.length ? (i - 1 + banners.length) % banners.length : 0));

  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(next, 5000);
    return () => clearInterval(t);
  }, [next, banners.length]);

  if (!banners.length) return null;
  const b = banners[index];

  return (
    <section aria-label="Ofertas destacadas" className="relative overflow-hidden rounded-3xl shadow-soft">
      <div className="relative h-56 sm:h-72 lg:h-80">
        {banners.map((banner, i) => (
          <div key={banner.id} className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}>
            <Image src={banner.image} alt={banner.title} fill priority={i === 0} sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/75 via-slate-900/40 to-transparent" />
          </div>
        ))}
        <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-10 lg:px-14">
          <p className="max-w-md text-2xl font-black leading-tight text-white sm:text-4xl">{b.title}</p>
          {b.subtitle && <p className="mt-2 max-w-md text-sm text-white/85 sm:text-base">{b.subtitle}</p>}
          {b.linkUrl && (
            <Link href={b.linkUrl} className="mt-5 inline-flex w-fit items-center rounded-full bg-gradient-to-r from-brand to-red-600 px-6 py-3 text-sm font-bold text-white shadow transition hover:opacity-90">
              {b.ctaLabel ?? "Ver ahora"}
            </Link>
          )}
        </div>
      </div>

      {banners.length > 1 && (
        <>
          <button onClick={prev} aria-label="Anterior" className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow transition hover:scale-110">
            <ChevronLeft size={20} />
          </button>
          <button onClick={next} aria-label="Siguiente" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow transition hover:scale-110">
            <ChevronRight size={20} />
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {banners.map((banner, i) => (
              <button key={banner.id} onClick={() => setIndex(i)} aria-label={`Ir al banner ${i + 1}`} className={`h-2.5 rounded-full transition-all ${i === index ? "w-7 bg-white" : "w-2.5 bg-white/50 hover:bg-white"}`} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
