export default function MetricCard({ label, value, subtext, icon, color = 'brand' }) {
  const colorMap = {
    brand: 'text-brand-600 bg-brand-500/10 border-brand-500/20 dark:text-brand-400',
    success: 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20 dark:text-emerald-400',
    warning: 'text-amber-600 bg-amber-500/10 border-amber-500/20 dark:text-amber-400',
    danger: 'text-rose-600 bg-rose-500/10 border-rose-500/20 dark:text-rose-400',
    muted: 'text-slate-500 bg-slate-500/10 border-slate-500/20 dark:text-slate-400',
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-800/50">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">{label}</p>
        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${colorMap[color] || colorMap.brand}`}>
          {icon}
        </div>
      </div>
      <p className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-slate-100">{value}</p>
      <p className="mt-1 text-[11px] leading-tight text-slate-500 sm:text-xs dark:text-slate-400">{subtext}</p>
    </div>
  );
}
