import TaskRow from './TaskRow';

export default function TaskList({
  tasks,
  filterStatus,
  filterPriority,
  filterCategory,
  searchQuery,
  todayStr,
  onToggle,
  onEdit,
  onDelete,
  emptyMessage,
}) {
  const filteredTasks = tasks.filter((t) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title?.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    if (filterStatus && t.status !== filterStatus) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    if (filterCategory && t.category !== filterCategory) return false;
    return true;
  });

  if (filteredTasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white/60 px-4 py-12 text-center dark:border-slate-700 dark:bg-slate-800/30">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-700/50">
          <svg className="h-8 w-8 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{emptyMessage || 'No tasks found'}</h3>
        <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">
          {searchQuery
            ? `No tasks matching "${searchQuery}"`
            : filterStatus || filterPriority || filterCategory
            ? 'No tasks match the current filters.'
            : 'Your workspace is clear.'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      {filteredTasks.map((t) => (
        <TaskRow
          key={t.id}
          task={t}
          todayStr={todayStr}
          onToggle={(id, status) => onToggle(t.id, status)}
          onEdit={() => onEdit(t)}
          onDelete={(id, title) => onDelete(id, title)}
        />
      ))}
    </div>
  );
}
