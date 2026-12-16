import React from "react";
import { ChevronDown } from "lucide-react";

export type Column<T> = { key: keyof T | string; label: string; render?: (val: any, row: T) => React.ReactNode };

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  pageSize = 10,
}: {
  columns: Column<T>[];
  data: T[];
  pageSize?: number;
}) {
  const [page, setPage] = React.useState(1);
  const [sort, setSort] = React.useState<{ key: string; dir: "asc" | "desc" } | null>(null);
  const totalPages = Math.max(1, Math.ceil(data.length / pageSize));
  const sorted = React.useMemo(() => {
    if (!sort) return data;
    return [...data].sort((a, b) => {
      const av = a[sort.key as any];
      const bv = b[sort.key as any];
      if (av < bv) return sort.dir === "asc" ? -1 : 1;
      if (av > bv) return sort.dir === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, sort]);
  const paged = sorted.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="rounded-2xl bg-white shadow-card overflow-hidden">
      <table className="w-full text-left border-b border-slate-100">
        <thead className="bg-slate-50 border-b">
          <tr>
            {columns.map((col) => {
              const active = sort?.key === col.key;
              return (
              <th
                key={String(col.key)}
                className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500"
                onClick={() => setSort((s) => (s?.key === col.key ? { key: col.key as string, dir: s.dir === "asc" ? "desc" : "asc" } : { key: col.key as string, dir: "asc" }))}
              >
                  <div className="flex items-center gap-1 cursor-pointer select-none">
                    {col.label}
                    {active && <ChevronDown size={12} className={sort.dir === "asc" ? "rotate-180" : ""} />}
                  </div>
                </th>
              );
            })}
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {paged.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50/50 transition">
              {columns.map((col) => (
                <td key={String(col.key)} className="px-4 py-3 text-sm text-slate-600">
                  {col.render ? col.render(col.key, row) : String(row[col.key as any] ?? "-")}
                </td>
              ))}
              <td className="px-4 py-3 text-right" />
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-sm text-slate-500">
                No hay registros.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 flex items-center justify-between text-sm">
          <span className="text-slate-500">Página {page} de {totalPages}</span>
          <div className="flex gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-2.5 py-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40">
              Anterior
            </button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-2.5 py-1.5 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40">
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
