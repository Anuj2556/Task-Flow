const STATUS_STYLES = {
  pending: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-400 dark:bg-amber-500/10 dark:border-amber-500/20',
  'in-progress': 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-500/10 dark:border-slate-500/20',
  completed: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/20',
};

const STATUS_LABELS = {
  pending: 'To do',
  'in-progress': 'In progress',
  completed: 'Completed',
};

const PRIORITY_STYLES = {
  high: 'text-rose-700 bg-rose-50 border-rose-200 dark:text-rose-400 dark:bg-rose-500/10 dark:border-rose-500/20',
  medium: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-500/10 dark:border-emerald-500/20',
  low: 'text-slate-600 bg-slate-100 border-slate-200 dark:text-slate-400 dark:bg-slate-500/10 dark:border-slate-500/20',
};

export default function TaskRow({ task, todayStr, onEdit, onDelete, onToggle }) {
  const isCompleted = task.status === 'completed';
  const isOverdue = task.due_date && task.due_date.split('T')[0] < todayStr && !isCompleted;
  const isDueToday = task.due_date && task.due_date.split('T')[0] === todayStr && !isCompleted;

  const categoryIcons = {
    Work: '💼',
    Personal: '👤',
    Feature: '🚀',
    Bug: '🐛',
    Design: '🎨',
  };

  // Render a due date as the user's local calendar date (no UTC timezone shift).
  // `due_date` may arrive as "YYYY-MM-DD" or "YYYY-MM-DDTHH:mm:ss.sssZ".
  function formatDueDate(iso) {
    const d = iso?.split('T')[0];
    if (!d) return '';
    const [y, m, day] = d.split('-').map(Number);
    return new Date(y, m - 1, day).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  }

  async function handleToggle() {
    try {
      await onToggle(task.id, isCompleted ? 'pending' : 'completed');
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div
      className={`group flex items-start gap-3 rounded-xl border p-3 transition-all sm:items-center sm:gap-4 ${
        isCompleted
          ? 'border-transparent bg-slate-50 dark:bg-slate-800/30'
          : 'border-transparent hover:border-slate-200 hover:bg-white dark:hover:border-slate-700 dark:hover:bg-slate-800/40'
      }`}
    >
      <button
        onClick={handleToggle}
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors sm:mt-0 ${
          isCompleted
            ? 'border-emerald-500 bg-emerald-500 text-white'
            : 'border-slate-300 bg-white hover:border-brand-500 dark:border-slate-600 dark:bg-slate-900 dark:hover:border-brand-400'
        }`}
        aria-label={isCompleted ? 'Mark as pending' : 'Mark as done'}
      >
        {isCompleted && (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`block max-w-full truncate text-sm font-medium ${
              isCompleted ? 'text-slate-400 line-through dark:text-slate-500' : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {task.title}
          </span>
          {task.priority && task.priority !== 'medium' && (
            <span className={`whitespace-nowrap rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.low}`}>
              {task.priority === 'high' ? '🔥 High' : task.priority === 'low' ? '🌱 Low' : '⚡ Medium'}
            </span>
          )}
        </div>
        {task.description && (
          <p className="mt-1 line-clamp-1 truncate text-sm text-slate-500 dark:text-slate-400">{task.description}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:gap-3">
          {task.category && task.category !== 'General' && (
            <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              {categoryIcons[task.category]} {task.category}
            </span>
          )}
          {task.due_date && (
            <span className={`flex items-center gap-1 whitespace-nowrap rounded-md border px-2 py-0.5 ${
              isOverdue
                ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400'
                : isDueToday
                ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400'
                : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-600 dark:bg-slate-700 dark:text-slate-300'
            }`}>
              📅{' '}
              {isDueToday ? 'Today' : isOverdue ? 'Overdue' : formatDueDate(task.due_date)}
            </span>
          )}
          <span className={`whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLES[task.status] || STATUS_STYLES.pending}`}>
            {STATUS_LABELS[task.status] || 'To do'}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 transition-opacity sm:gap-2 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <button
          onClick={() => onEdit(task)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white"
          title="Edit task"
          aria-label={`Edit ${task.title}`}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={() => onDelete(task.id, task.title)}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
          title="Delete task"
          aria-label={`Delete ${task.title}`}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
