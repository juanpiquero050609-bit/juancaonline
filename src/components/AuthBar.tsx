"use client";
import { useState, useEffect } from "react";
import { signIn, signOut } from "next-auth/react";
import Link from "next/link";
import { LogOut, Shield } from "lucide-react";

export function useAuth() {
  const [session, setSession] = useState<any>(null);
  const [status, setStatus] = useState<"authenticated" | "loading" | "unauthenticated">("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const json = await res.json();
        if (!cancelled) {
          setSession(json.user);
          setStatus(json.user ? "authenticated" : "unauthenticated");
        }
      } catch {
        if (!cancelled) setStatus("unauthenticated");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const isAuthenticated = status === "authenticated";
  const user = session ?? null;
  const isAdmin = isAuthenticated && user?.role === "ADMIN";
  const isEditor = isAuthenticated && ["ADMIN", "EDITOR"].includes(user?.role ?? "");

  return { session: user, status, isAuthenticated, isAdmin, isEditor };
}

export default function AuthBar() {
  const { session, status, isAuthenticated, isAdmin } = useAuth();

  if (status === "loading") return null;

  const user = session ?? null;
  return (
    <div className="border-t border-slate-100 bg-white">
      <div className="mx-auto max-w-7xl flex items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        {isAuthenticated ? (
          <>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-slate-700">Hola, {user?.name ?? user?.email}</span>
              <span className="h-5 w-px bg-slate-200 mx-1" aria-hidden="true" />
              <span className="inline-flex items-center rounded-full bg-brand-light px-2.5 py-0.5 text-[10px] font-bold text-brand-dark uppercase tracking-tighter">
                {user?.role}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/admin" className="text-sm font-medium text-brand hover:underline flex items-center gap-1">
                <Shield size={16} /> Panel admin
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-sm font-medium text-slate-600 hover:text-red-600 underline flex items-center gap-1"
              >
                <LogOut size={16} /> Cerrar sesión
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link href="/auth/signin" className="text-sm font-medium text-brand hover:underline">Iniciar sesión</Link>
            <Link href="/auth/register" className="rounded-full bg-gradient-to-r from-brand to-red-600 px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-90">Crear cuenta</Link>
          </div>
        )}
      </div>
    </div>
  );
}
