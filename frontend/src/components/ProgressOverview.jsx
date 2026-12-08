export default function ProgressOverview({
  totalCount,
  completedCount,
  inProgressCount,
  pendingCount,
  openCount,
  completionPercentage,
}) {
  const circumference = 2 * Math.PI * 48;

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold tracking-tight text-slate-950 dark:text-white">Progress overview</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{totalCount} total task{totalCount === 1 ? '' : 's'}</p>
        </div>
        <span className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
          {completionPercentage}% done
        </span>
      </div>

      <div className="relative mx-auto my-7 flex h-36 w-36 items-center justify-center">
        <svg className="-rotate-90" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="48" stroke="currentColor" strokeWidth="10" fill="none" className="text-slate-100 dark:text-slate-800" />
          <circle
            cx="60"
            cy="60"
            r="48"
            stroke="currentColor"
            strokeWidth="10"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - completionPercentage / 100)}
            strokeLinecap="round"
            className="text-emerald-500 transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{completionPercentage}%</span>
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Completed</span>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 divide-x divide-slate-200 rounded-xl bg-slate-50 py-3 dark:divide-slate-800 dark:bg-slate-950/70">
        <div className="text-center">
          <p className="text-xl font-bold text-slate-900 dark:text-white">{completedCount}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed</p>
        </div>
        <div className="text-center">
          <p className="text-xl font-bold text-slate-900 dark:text-white">{openCount}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Remaining</p>
        </div>
      </div>

      <div className="mb-5 flex h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" aria-label="Task status distribution">
        {totalCount > 0 && (
          <>
            <span className="bg-emerald-500 transition-all" style={{ width: `${(completedCount / totalCount) * 100}%` }} />
            <span className="bg-emerald-500 transition-all" style={{ width: `${(inProgressCount / totalCount) * 100}%` }} />
            <span className="bg-amber-400 transition-all" style={{ width: `${(pendingCount / totalCount) * 100}%` }} />
          </>
        )}
      </div>

      <div className="space-y-3">
        {[
          { label: 'Completed', value: completedCount, color: 'bg-emerald-500' },
          { label: 'In progress', value: inProgressCount, color: 'bg-emerald-500' },
          { label: 'To do', value: pendingCount, color: 'bg-amber-400' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs">
            <span className={`h-2 w-2 rounded-full ${item.color}`} />
            <span className="flex-1 text-slate-500 dark:text-slate-400">{item.label}</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">{item.value}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}
