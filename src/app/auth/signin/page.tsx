"use client";
import { signIn } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";

const inputCls = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand";

export default function SignInPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = e.currentTarget as HTMLFormElement;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;
    const password = (form.elements.namedItem("password") as HTMLInputElement).value;

    try {
      const res = await signIn("credenciales", { email, password, redirect: false });
      if (res?.error) {
        setError(res.error === "CredentialsSignin" ? "Correo o contraseña incorrectos." : res.error);
      } else if (res?.ok) {
        window.location.href = "/admin";
      } else {
        setError("Correo o contraseña incorrectos.");
      }
    } catch (err: any) {
      setError(err?.message ?? "Error al iniciar sesión.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft">
        <div className="mb-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-red-600 text-white font-black text-xl mx-auto">J</span>
          <h2 className="mt-3 text-xl font-extrabold">Iniciar sesión</h2>
          <p className="mt-1 text-sm text-slate-500">Acceso a tu cuenta o panel de administración</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-bold mb-1.5">Correo electrónico</label>
            <input name="email" type="email" required placeholder="tu@correo.com" className={inputCls} />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1.5">Contraseña</label>
            <input name="password" type="password" required className={inputCls} />
          </div>
          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-brand to-red-600 py-3 font-bold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Ingresando…" : "Iniciar sesión"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          ¿Eres cliente nuevo?{" "}
          <Link href="/auth/register" className="text-brand font-medium hover:underline">
            Regístrate como cliente
          </Link>
        </p>
      </div>
    </div>
  );
}
