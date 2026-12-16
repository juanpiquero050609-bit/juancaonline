"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, ShoppingCart, User, Menu, X, Zap } from "lucide-react";
import { useCart } from "@/context/CartContext";

type Suggestion = { id: string; name: string; slug: string; priceCents: number; image?: string };

export default function Header() {
  const { count } = useCart();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) { setSuggestions([]); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products/search?q=${encodeURIComponent(q)}`);
        if (res.ok) setSuggestions(await res.json());
      } catch {}
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(q ? `/catalogo?q=${encodeURIComponent(q)}` : "/catalogo");
  };

  const navLinks = [
    ["Electrónica", "/catalogo?category=electronica"],
    ["Hogar", "/catalogo?category=hogar"],
    ["Moda", "/catalogo?category=moda"],
    ["Gaming", "/catalogo?category=gaming"],
    ["Ofertas del día", "/#ofertas"],
    ["Más vendidos", "/#mas-vendidos"],
  ] as const;

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <div className="bg-gradient-to-r from-brand to-red-600 text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-1.5 text-xs sm:text-[13px]">
          <Zap size={14} className="shrink-0" />
          <span className="truncate">Envío coordinado por WhatsApp · Pide hoy y paga como prefieras</span>
          <Link href="/catalogo" className="ml-auto hidden shrink-0 font-semibold underline sm:block">Ver todo el catálogo</Link>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6">
        <button className="rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen((v) => !v)} aria-label="Menú">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-red-600 text-xl font-black text-white shadow">
            J
          </span>
          <span className="hidden leading-tight sm:block">
            <span className="block text-[17px] font-extrabold tracking-tight">JuanCarlitos</span>
            <span className="block text-[11px] font-semibold uppercase tracking-widest text-brand">Online</span>
          </span>
        </Link>

        {/* Buscador con autocompletado */}
        <div ref={boxRef} className="relative min-w-0 flex-1">
          <form onSubmit={submit} role="search" className="flex overflow-hidden rounded-full border-2 border-slate-200 bg-white transition focus-within:border-brand">
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              placeholder="Buscar auriculares, celulares, zapatillas…"
              aria-label="Buscar productos"
              className="w-full px-4 py-2.5 text-sm outline-none sm:text-base"
            />
            <button type="submit" aria-label="Buscar" className="shrink-0 bg-brand px-4 text-white transition hover:bg-brand-dark sm:px-5">
              <Search size={20} />
            </button>
          </form>
          {open && suggestions.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-slate-100">
              {suggestions.map((s) => (
                <li key={s.id}>
                  <Link href={`/producto/${s.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-brand-light">
                    <Search size={15} className="shrink-0 text-slate-400" />
                    <span className="truncate">{s.name}</span>
                    <span className="ml-auto shrink-0 font-semibold text-brand">${(s.priceCents / 100).toFixed(2)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <Link href="/cuenta" className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-slate-100 sm:flex">
            <User size={20} /> <span className="hidden md:inline">Mi cuenta</span>
          </Link>
          <Link href="/carrito" className="relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium hover:bg-slate-100" aria-label="Carrito">
            <ShoppingCart size={22} />
            <span className="hidden md:inline">Carrito</span>
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      <nav className="hidden border-t border-slate-100 lg:block" aria-label="Categorías">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 no-scrollbar">
          {navLinks.map(([label, href]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-brand-light hover:text-brand">
              {label}
            </Link>
          ))}
        </div>
      </nav>

      {mobileOpen && (
        <nav className="border-t border-slate-100 px-4 py-3 lg:hidden" aria-label="Menú móvil">
          <ul className="space-y-1">
            {navLinks.map(([label, href]) => (
              <li key={href}>
                <Link href={href} onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-brand-light">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/cuenta" onClick={() => setMobileOpen(false)} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-brand-light">
                Mi cuenta
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
