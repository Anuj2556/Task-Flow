const metrics = [
  { key: 'open', label: 'Open tasks', icon: '▤', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
  { key: 'today', label: 'Due today', icon: '◷', color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' },
  { key: 'completed', label: 'Completed', icon: '✓', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
  { key: 'overdue', label: 'Overdue', icon: '!', color: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
];

export default function DashboardSummary({
  formattedToday,
  greetingTime,
  user,
  openCount,
  overdueCount,
  dueTodayCount,
  completedCount,
  openNewTaskModal,
}) {
  const values = {
    open: openCount,
    today: dueTodayCount,
    completed: completedCount,
    overdue: overdueCount,
  };

  return (
    <>
      <section className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{formattedToday}</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            {greetingTime}, {user?.name || 'there'}
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            You have <span className="font-semibold text-slate-700 dark:text-slate-200">{openCount} open task{openCount === 1 ? '' : 's'}</span>
            {overdueCount > 0 ? ` and ${overdueCount} overdue.` : '.'}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          onClick={openNewTaskModal}
        >
          <span className="text-lg leading-none">+</span>
          New task
        </button>
      </section>

      <section aria-label="Task summary" className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.key} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/50 sm:p-5 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/10">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{metric.label}</p>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg font-bold ${metric.color}`} aria-hidden="true">
                {metric.icon}
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">{values[metric.key]}</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {metric.key === 'overdue' ? overdueCount > 0 ? 'Needs attention' : 'Nothing overdue' : metric.key === 'today' ? 'Due before the day ends' : metric.key === 'completed' ? 'Tasks finished' : 'Across your workspace'}
            </p>
          </article>
        ))}
      </section>
    </>
  );
}
