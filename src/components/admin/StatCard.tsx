export function StatCard({ title, value, subtitle, trend, icon: Icon }: { title: string; value: React.ReactNode; subtitle?: string; trend?: { up: boolean; label: string }; icon?: React.ComponentType<{ size?: number; className?: string }> }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-card">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
          <div className="mt-1 flex items-baseline gap-1">
            <span className="text-2xl font-extrabold text-ink">{value}</span>
            {subtitle && <span className="text-sm text-slate-400">{subtitle}</span>}
          </div>
          {trend && (
            <p className={`mt-1.5 text-xs font-semibold ${trend.up ? "text-emerald-600" : "text-red-600"}`}>
              {trend.up ? "▲" : "▼"} {trend.label}
            </p>
          )}
        </div>
        {Icon && <Icon size={26} className="text-slate-200 shrink-0" />}
      </div>
    </div>
  );
}
