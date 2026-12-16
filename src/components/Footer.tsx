import Link from "next/link";
import { SITE_NAME } from "@/lib/config";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="flex items-center gap-2 text-lg font-extrabold">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-red-600 text-white">J</span>
            JuanCarlitos <span className="text-brand">Online</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            Tu tienda de confianza. Elige, pide por WhatsApp y coordina el pago y la entrega sin complicaciones.
          </p>
        </div>
        <nav aria-label="Tienda">
          <h3 className="font-bold">Tienda</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link className="hover:text-brand" href="/catalogo">Todo el catálogo</Link></li>
            <li><Link className="hover:text-brand" href="/#ofertas">Ofertas del día</Link></li>
            <li><Link className="hover:text-brand" href="/#mas-vendidos">Más vendidos</Link></li>
            <li><Link className="hover:text-brand" href="/carrito">Mi carrito</Link></li>
          </ul>
        </nav>
        <nav aria-label="Ayuda">
          <h3 className="font-bold">Ayuda</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link className="hover:text-brand" href="/terminos">Términos y condiciones</Link></li>
            <li><Link className="hover:text-brand" href="/privacidad">Política de privacidad</Link></li>
            <li><Link className="hover:text-brand" href="/devoluciones">Política de devoluciones</Link></li>
          </ul>
        </nav>
        <div>
          <h3 className="font-bold">Atención al cliente</h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Te atendemos por WhatsApp todos los días. Pulsa el botón verde de la esquina para escribirnos.
          </p>
        </div>
      </div>
      <div className="border-t border-slate-100 py-4 text-center text-sm text-slate-400">
        © {new Date().getFullYear()} {SITE_NAME}. Todos los derechos reservados.
      </div>
    </footer>
  );
}
