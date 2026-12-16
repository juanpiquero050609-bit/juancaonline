"use client";
import { useState, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";

const inputCls = "rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-brand w-full";

export default function SettingsPage() {
  const [items, setItems] = useState<{ key: string; value: string }[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [val, setVal] = useState("");

  const defaults = [
    { key: "whatsapp_number", label: "Número de WhatsApp", hint: "Solo dígitos, ej. 5359705886" },
    { key: "currency", label: "Moneda", hint: "ej. USD, EUR, CUP" },
    { key: "welcome_message", label: "Mensaje de bienvenida", hint: "Se muestra en el Home" },
    { key: "payment_instructions", label: "Instrucciones de pago", hint: "Se muestra al cliente al finalizar" },
    { key: "shipping_cents", label: "Envío (centavos)", hint: "Costo fijo de envío, ej. 0" },
  ];

  useEffect(() => { load(); }, []);
  async function load() { const r = await fetch("/api/admin/settings", { cache: "no-store" }); setItems(await r.json()); }
  function get(key: string) { return items.find((i) => i.key === key)?.value ?? ""; }
  async function save(key: string) {
    await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, value: val }) });
    setEditing(null); setVal(""); load();
  }

  return (
    <AdminLayout>
      <div className="space-y-5">
        <div>
          <h2 className="text-xl font-extrabold">Ajustes de la tienda</h2>
          <p className="text-sm text-slate-500">Edita estos valores sin tocar el código. Se reflejan en el sitio y en los mensajes de WhatsApp.</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <div className="divide-y divide-slate-100">
            {defaults.map((d) => (
              <div key={d.key} className="px-5 py-4 flex items-center justify-between group hover:bg-slate-50/50">
                <div>
                  <div className="text-sm font-medium">{d.label}</div>
                  <div className="text-xs text-slate-500">{d.hint}</div>
                  <div className="text-xs text-slate-400 mt-1">{get(d.key) || ""}</div>
                </div>
                <div className="flex items-center gap-3">
                  {editing === d.key ? (
                    <>
                      <input value={val} onChange={(e) => setVal(e.target.value)} className="w-64 text-sm border-b border-slate-200 focus:border-brand outline-none" />
                      <button onClick={() => save(d.key)} className="text-xs font-bold text-brand hover:underline">Guardar</button>
                      <button onClick={() => setEditing(null)} className="text-xs text-slate-400 hover:text-red-600">Cancelar</button>
                    </>
                  ) : (
                    <button onClick={() => { setEditing(d.key); setVal(get(d.key)); }} className="text-xs font-medium text-brand hover:underline">Editar</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-3">¿Cómo se usa?</h3>
          <ul className="space-y-1 text-sm text-slate-600 leading-relaxed">
            <li> <strong>whatsapp_number:</strong> Se usa en el botón flotante, en &quot;Preguntar por este producto&quot; y en los mensajes de pedido.</li>
            <li> <strong>currency:</strong> Moneda que se muestra en precios y totales.</li>
            <li> <strong>welcome_message:</strong> Banner de bienvenida en el Home.</li>
            <li> <strong>payment_instructions:</strong> Se muestra al cliente al finalizar el pedido (transferencia, efectivo, etc.).</li>
            <li> <strong>shipping_cents:</strong> Costo fijo de envío sumado al total del pedido.</li>
          </ul>
        </div>
      </div>
    </AdminLayout>
  );
}
