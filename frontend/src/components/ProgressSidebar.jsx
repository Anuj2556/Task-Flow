export default function ProgressSidebar({
  totalCount,
  completedCount,
  openCount,
  inProgressCount,
  pendingCount,
}) {
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <aside className="flex w-full shrink-0 flex-col gap-6 lg:w-72">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
        <h3 className="mb-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Progress overview</h3>

        <div className="relative mb-4 flex h-32 w-32 items-center justify-center">
          <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="48"
              stroke="currentColor"
              strokeWidth="10"
              fill="none"
              className="text-slate-200 dark:text-slate-700"
            />
            <circle
              cx="60"
              cy="60"
              r="48"
              stroke="currentColor"
              strokeWidth="10"
              fill="none"
              strokeDasharray="301.59"
              strokeDashoffset={`${301.59 * (1 - completionPercentage / 100)}`}
              strokeLinecap="round"
              className="text-brand-500 transition-all duration-500"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{completionPercentage}%</span>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">Completed</span>
          </div>
        </div>

        <div className="mb-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>{completedCount} done</span>
          <span>{openCount} open</span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-3 rounded-full bg-emerald-500" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Completed</span>
            <span className="ml-auto text-xs font-medium text-slate-900 dark:text-slate-100">{completedCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-3 rounded-full bg-slate-400 dark:bg-slate-500" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">In progress</span>
            <span className="ml-auto text-xs font-medium text-slate-900 dark:text-slate-100">{inProgressCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-3 rounded-full bg-amber-500" />
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">To do</span>
            <span className="ml-auto text-xs font-medium text-slate-900 dark:text-slate-100">{pendingCount}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Task distribution</h3>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className="h-full bg-brand-500"
            style={{ width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className="h-full bg-slate-400 dark:bg-slate-500"
            style={{ width: `${totalCount ? (inProgressCount / totalCount) * 100 : 0}%` }}
          />
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
          <div
            className="h-full bg-amber-500"
            style={{ width: `${totalCount ? (pendingCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>
    </aside>
  );
}
