"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useAuth } from "@/components/AuthBar";
import { LayoutDashboard, Package, ShoppingCart, CreditCard, Users, Ticket, FileText, Settings, Shield, Tag, Image as ImageIcon, ThumbsUp } from "lucide-react";

const nav = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Pedidos", href: "/admin/orders", icon: ShoppingCart },
  { name: "Productos", href: "/admin/products", icon: Package },
  { name: "Categorías", href: "/admin/categories", icon: ImageIcon },
  { name: "Marcas", href: "/admin/brands", icon: ImageIcon },
  { name: "Cupones", href: "/admin/coupons", icon: Tag },
  { name: "Clientes", href: "/admin/customers", icon: Users },
  { name: "Reseñas", href: "/admin/reviews", icon: ThumbsUp },
  { name: "Banners", href: "/admin/banners", icon: FileText },
  { name: "Ajustes", href: "/admin/settings", icon: Settings },
] as const;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const user = (session?.user as any) ?? null;

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className={`fixed left-0 top-0 bottom-0 w-16 lg:w-64 bg-white border-r border-slate-200 z-30 transition-all duration-300 overflow-hidden ${collapsed ? "lg:w-16" : ""}`}>
        <div className="flex items-center justify-between h-14 px-3 border-b border-slate-100">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-red-600 text-white font-black text-sm">J</span>
          <button onClick={() => setCollapsed((c) => !c)} className="lg:hidden p-1 hover:bg-slate-100 rounded" aria-label="Colapsar menú">
            <span className="w-5 h-0.5 bg-current" />
          </button>
        </div>
        <nav className="flex-1 py-4 overflow-y-auto">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link key={item.name} href={item.href} className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition ${active ? "bg-brand-light text-brand" : "text-slate-600 hover:bg-slate-100"}`}>
                <Icon size={18} className={`shrink-0 ${active ? "text-brand" : "text-slate-400"}`} />
                {!collapsed && item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-slate-100">
          <button
            onClick={() => { signOut({ callbackUrl: "/" }); router.push("/"); }}
            className="flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition"
          >
            <span className="shrink-0">Cerrar sesión</span>
          </button>
          <p className={collapsed ? "hidden" : "mt-1 text-xs text-slate-400 px-3"}>
            {user?.role ?? ""}
          </p>
        </div>
      </aside>

      {/* Main */}
      <div className={`flex-1 lg:pl-16 ${collapsed ? "lg:pl-0" : ""} relative`}>
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-100">
          <div className="flex items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
            <h1 className="text-lg font-extrabold text-ink">{pageTitle(pathname)}</h1>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-block text-sm text-slate-500">{new Date().toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" })}</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white text-xs font-bold shrink-0">
                {(user?.name ?? user?.email ?? "U").charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function pageTitle(path: string): string {
  const map: Record<string, string> = {
    "/admin": "Dashboard",
    "/admin/orders": "Pedidos",
    "/admin/products": "Productos",
    "/admin/categories": "Categorías",
    "/admin/brands": "Marcas",
    "/admin/coupons": "Cupones",
    "/admin/customers": "Clientes",
    "/admin/reviews": "Reseñas",
    "/admin/banners": "Banners",
    "/admin/settings": "Ajustes",
  };
  for (const [k, v] of Object.entries(map)) {
    if (path === k || path.startsWith(k + "/")) return v;
  }
  return "Administración";
}
