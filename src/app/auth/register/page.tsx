"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const inputCls = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand";

export default function RegisterPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = e.currentTarget as HTMLFormElement;
    const name = (form.elements.namedItem("name") as HTMLInputElement).value;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? "No se pudo crear la cuenta.");
        return;
      }

      router.push("/auth/signin?registered=1");
    } catch {
      setError("Error al crear la cuenta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft">
        <div className="mb-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-red-600 text-white font-black text-xl mx-auto">J</span>
          <h2 className="mt-3 text-xl font-extrabold">Crear cuenta</h2>
          <p className="mt-1 text-sm text-slate-500">Regístrate como cliente para ver tu historial de pedidos</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1.5">Nombre completo</label>
            <input name="name" type="text" required placeholder="Juan Pérez" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Correo electrónico</label>
            <input name="email" type="email" required placeholder="tu@correo.com" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Contraseña</label>
            <input name="password" type="password" required minLength={6} placeholder="••••••••" className={inputCls} />
          </div>
          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-brand to-red-600 py-3 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Creando…" : "Crear cuenta"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          ¿Ya tienes cuenta?{" "}
          <Link href="/auth/signin" className="text-brand font-medium hover:underline">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}
