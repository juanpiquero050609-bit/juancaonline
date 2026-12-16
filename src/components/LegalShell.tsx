export default function LegalShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl py-10">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      <p className="mt-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
        Plantilla editable: sustituye este texto por tus condiciones definitivas (o edítalo desde el panel en la Fase 2).
      </p>
      <div className="mt-6 space-y-5 leading-relaxed text-slate-600 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-ink">
        {children}
      </div>
    </article>
  );
}
