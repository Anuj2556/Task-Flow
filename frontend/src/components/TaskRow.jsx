export default function TaskRow({ task, todayStr, onUpdate, onDelete, onToggle }) {
  const isCompleted = task.status === 'completed';
  const isOverdue = task.due_date && task.due_date.split('T')[0] < todayStr && !isCompleted;
  const isDueToday = task.due_date && task.due_date.split('T')[0] === todayStr && !isCompleted;

  const statusConfig = {
    pending: { label: 'To do', color: 'text-amber-500 bg-amber-500/10 border-amber-500/20' },
    'in-progress': { label: 'In progress', color: 'text-slate-500 bg-slate-500/10 border-slate-500/20' },
    completed: { label: 'Completed', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20' },
  };

  const categoryIcons = {
    Work: '💼',
    Personal: '👤',
    Feature: '🚀',
    Bug: '🐛',
    Design: '🎨',
  };

  async function handleToggle() {
    try {
      await onToggle(task.id, isCompleted ? 'pending' : 'completed');
    } catch (err) {
      console.error(err);
    }
  }

  async function handleEditClick() {
    onUpdate(task);
  }

  async function handleDeleteClick() {
    onDelete(task.id, task.title);
  }

  return (
    <div
      className={`group flex items-center gap-4 rounded-xl border border-transparent p-3 transition-all ${
        isCompleted ? 'bg-slate-800/30' : 'hover:bg-slate-800/40 hover:border-slate-700'
      }`}
    >
      <button
        onClick={handleToggle}
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          isCompleted
            ? 'border-emerald-500 bg-emerald-500'
            : 'border-slate-600 bg-slate-900 hover:border-brand-400'
        }`}
        aria-label={isCompleted ? 'Mark as pending' : 'Mark as done'}
      >
        {isCompleted && (
          <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        )}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span
            className={`block truncate text-sm font-medium ${
              isCompleted ? 'text-slate-500 line-through' : 'text-slate-100'
            }`}
          >
            {task.title}
          </span>
          {task.priority && task.priority !== 'medium' && (
            <span className={`px-2 py-0.5 rounded text-xs font-medium uppercase tracking-wider ${
              task.priority === 'high'
                ? 'text-rose-500 bg-rose-500/10 border border-rose-500/20'
                : task.priority === 'low'
                ? 'text-amber-700 bg-amber-100 border border-amber-200'
                : 'text-emerald-700 bg-emerald-100 border border-emerald-200'
            }`}>
              {task.priority === 'high' ? '🔥 High' : task.priority === 'low' ? '🌱 Low' : '⚡ Medium'}
            </span>
          )}
        </div>
        {task.description && (
          <p className="mt-1 line-clamp-1 text-sm text-slate-400 truncate">{task.description}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
          {task.category && task.category !== 'General' && (
            <span className="flex items-center gap-1 text-slate-400">
              {categoryIcons[task.category]} {task.category}
            </span>
          )}
          {task.due_date && (
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-md ${
              isOverdue
                ? 'bg-red-500/10 border border-red-500/20 text-red-400'
                : isDueToday
                ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400'
                : 'bg-slate-700 border border-slate-600 text-slate-300'
            }`}>
              📅{' '}
              {isDueToday ? 'Today' : isOverdue ? 'Overdue' : new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          )}
          <span className={`px-2 py-0.5 rounded-md ${statusConfig[task.status]?.color || statusConfig.pending.color} text-[10px] font-semibold`}>
            {statusConfig[task.status]?.label || 'To do'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={handleEditClick}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
          title="Edit task"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={handleDeleteClick}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
          title="Delete task"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
