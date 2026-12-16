import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { UserRound, Clock, MapPin, Package } from "lucide-react";

export const metadata = { title: "Mi cuenta" };

export default async function CuentaPage() {
  const session = (await getServerSession(authOptions as any)) as { user: { id: string; role: string; email: string } } | null;
  if (!session?.user?.id) {
    return (
      <div className="mx-auto max-w-xl py-14 text-center">
        <p className="text-slate-500">Debes iniciar sesión para ver tu cuenta.</p>
        <Link href="/auth/signin" className="mt-4 inline-block rounded-full bg-gradient-to-r from-brand to-red-600 px-7 py-3 font-bold text-white transition hover:opacity-90">
          Iniciar sesión
        </Link>
      </div>
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        include: { items: true },
      },
      addresses: true,
    },
  });

  if (!user) {
    return (
      <div className="mx-auto max-w-xl py-14 text-center">
        <p className="text-slate-500">Usuario no encontrado.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="w-full lg:w-1/4">
          <div className="rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-center gap-4 mb-6">
              <UserRound size={48} className="text-slate-300" />
              <div>
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-slate-500">{user.email}</p>
                <p className="text-xs font-medium text-brand uppercase">{user.role}</p>
              </div>
            </div>
            <nav className="space-y-2">
              <Link href="/cuenta" className="block rounded-xl bg-brand/10 px-4 py-3 text-sm font-medium text-brand">Mi perfil</Link>
              <Link href="/cuenta/pedidos" className="block rounded-xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-50">Mis pedidos</Link>
              <Link href="/cuenta/direcciones" className="block rounded-xl px-4 py-3 text-sm text-slate-600 hover:bg-slate-50">Direcciones</Link>
            </nav>
          </div>
        </aside>

        <main className="w-full lg:w-3/4 space-y-8">
          <section className="rounded-2xl bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Clock size={20} /> Mis pedidos
            </h2>
            {user.orders.length === 0 ? (
              <p className="text-slate-500">No tienes pedidos registrados.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-left text-xs font-semibold text-slate-500">
                      <th className="pb-3">Número</th>
                      <th className="pb-3">Fecha</th>
                      <th className="pb-3">Estado</th>
                      <th className="pb-3">Total</th>
                      <th className="pb-3">Ítems</th>
                    </tr>
                  </thead>
                  <tbody>
                    {user.orders.map((order) => (
                      <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="py-3 font-medium">#{order.orderNumber}</td>
                        <td className="py-3 text-slate-500">{new Date(order.createdAt).toLocaleDateString("es-ES")}</td>
                        <td className="py-3">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${order.status === "ENTREGADO" ? "bg-green-100 text-green-700" : order.status === "CANCELADO" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 font-medium">${(order.totalCents / 100).toFixed(2)}</td>
                        <td className="py-3 text-slate-500">{order.items.length} ítem{order.items.length !== 1 ? "s" : ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-white p-6 shadow-card">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <MapPin size={20} /> Direcciones
            </h2>
            {user.addresses.length === 0 ? (
              <p className="text-slate-500">No tienes direcciones guardadas.</p>
            ) : (
              <ul className="space-y-3">
                {user.addresses.map((addr) => (
                  <li key={addr.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                    <p className="font-medium">{addr.label}</p>
                    <p className="text-sm text-slate-600">{addr.detail}</p>
                    <p className="text-sm text-slate-600">{addr.city}</p>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/cuenta/direcciones" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-brand hover:underline">
              Gestionar direcciones <Package size={16} />
            </Link>
          </section>

          <Link href="/catalogo" className="mt-4 inline-block rounded-full bg-gradient-to-r from-brand to-red-600 px-7 py-3 font-bold text-white transition hover:opacity-90">
            Seguir comprando
          </Link>
        </main>
      </div>
    </div>
  );
}
