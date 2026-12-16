"use client";
export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="rounded-xl bg-gradient-to-r from-brand to-red-600 px-5 py-2.5 font-bold text-white shadow transition hover:opacity-90">
      Imprimir comprobante
    </button>
  );
}
