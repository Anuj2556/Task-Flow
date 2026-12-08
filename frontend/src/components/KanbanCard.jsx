const PRIORITY_STYLES = {
  high: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-500/10 dark:border-rose-500/20',
  medium: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/20',
  low: 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-500/10 dark:border-slate-500/20',
};

export default function KanbanCard({ task, onMove, onEdit, onDelete }) {
  const categoryIcons = {
    Work: '💼',
    Personal: '👤',
    Feature: '🚀',
    Bug: '🐛',
    Design: '🎨',
  };

  const moveActions = {
    pending: [{ label: '→ In Progress', status: 'in-progress' }],
    'in-progress': [
      { label: '← To Do', status: 'pending' },
      { label: '✓ Done', status: 'completed' },
    ],
    completed: [{ label: '↺ Reopen', status: 'in-progress' }],
  };

  async function handleMove(status) {
    try {
      await onMove(task.id, task, status);
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition-shadow hover:shadow-md sm:p-4 dark:border-slate-700 dark:bg-slate-800/60">
      <div className="flex items-start justify-between gap-2">
        <span
          className={`min-w-0 flex-1 truncate text-sm font-medium ${
            task.status === 'completed' ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-900 dark:text-slate-100'
          }`}
        >
          {task.title}
        </span>
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={() => onEdit(task)}
            className="flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-700 dark:hover:text-white"
            title="Edit"
            aria-label={`Edit ${task.title}`}
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(task.id, task.title)}
            className="flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
            title="Delete"
            aria-label={`Delete ${task.title}`}
          >
            🗑️
          </button>
        </div>
      </div>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">{task.description}</p>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
        {task.priority && (
          <span className={`whitespace-nowrap rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.low}`}>
            {task.priority === 'high' ? '🔥 High' : task.priority === 'low' ? '🌱 Low' : '⚡ Medium'}
          </span>
        )}
        {task.category && (
          <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            {categoryIcons[task.category]} {task.category}
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        {task.due_date && (
          <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            📅 {task.due_date.split('T')[0]}
          </span>
        )}
        <div className="flex flex-wrap gap-1">
          {moveActions[task.status]?.map((action) => (
            <button
              key={action.status}
              onClick={() => handleMove(action.status)}
              className={`whitespace-nowrap rounded border px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                action.status === 'completed'
                  ? 'border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-400 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-300'
                  : action.status === 'in-progress'
                  ? 'border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-500/30 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200'
                  : 'border-amber-300 text-amber-700 hover:bg-amber-50 dark:border-amber-500/30 dark:text-amber-400 dark:hover:bg-amber-500/20 dark:hover:text-amber-300'
              }`}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
