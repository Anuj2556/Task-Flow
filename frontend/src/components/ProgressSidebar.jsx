export default function ProgressSidebar({
  totalCount,
  completedCount,
  openCount,
  inProgressCount,
  pendingCount,
}) {
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <aside className="hidden lg:flex lg:w-72 flex-col gap-6">
      <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-6 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-100 mb-4">Progress overview</h3>

        <div className="relative flex h-32 w-32 items-center justify-center mb-4">
          <svg className="h-32 w-32" viewBox="0 0 120 120">
            <circle
              cx="60"
              cy="60"
              r="48"
              stroke="slate-700"
              strokeWidth="10"
              fill="none"
            />
            <circle
              cx="60"
              cy="60"
              r="48"
              stroke="brand-500"
              strokeWidth="10"
              fill="none"
              strokeDasharray="301.59"
              strokeDashoffset={`${301.59 * (1 - completionPercentage / 100)}`}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-slate-100">{completionPercentage}%</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">Completed</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
          <span>{completedCount}</span>
          <span>{openCount}</span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-3 bg-emerald-500 rounded-full" />
            <span className="text-xs font-medium text-slate-300">Completed</span>
            <span className="ml-auto text-xs font-medium text-slate-100">{completedCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-3 bg-slate-500 rounded-full" />
            <span className="text-xs font-medium text-slate-300">In progress</span>
            <span className="ml-auto text-xs font-medium text-slate-100">{inProgressCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-3 bg-amber-500 rounded-full" />
            <span className="text-xs font-medium text-slate-300">To do</span>
            <span className="ml-auto text-xs font-medium text-slate-100">{pendingCount}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-4 shadow-sm">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Task distribution</h3>
        <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden">
          <div
            className="h-full bg-brand-500"
            style={{ width: `${totalCount ? (completedCount / totalCount) * 100 : 0}%` }}
          />
        </div>
        <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden mt-2">
          <div
            className="h-full bg-slate-500"
            style={{ width: `${totalCount ? (inProgressCount / totalCount) * 100 : 0}%` }}
          />
        </div>
        <div className="h-2 w-full rounded-full bg-slate-700 overflow-hidden mt-2">
          <div
            className="h-full bg-amber-500"
            style={{ width: `${totalCount ? (pendingCount / totalCount) * 100 : 0}%` }}
          />
        </div>
      </div>
    </aside>
  );
}
