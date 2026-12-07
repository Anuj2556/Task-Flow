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
    <div className="flex flex-col gap-2 rounded-lg border border-slate-700 bg-slate-800/60 p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <span
          className={`block truncate text-sm font-medium ${
            task.status === 'completed' ? 'text-slate-500 line-through' : 'text-slate-100'
          }`}
        >
          {task.title}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(task)}
            className="h-6 w-6 flex items-center justify-center rounded text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
            title="Edit"
          >
            ✏️
          </button>
          <button
            onClick={() => onDelete(task.id, task.title)}
            className="h-6 w-6 flex items-center justify-center rounded text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-sm text-slate-400">{task.description}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        {task.priority && (
          <span className={`px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider ${
            task.priority === 'high'
              ? 'text-rose-500 bg-rose-500/10 border border-rose-500/20'
              : task.priority === 'low'
              ? 'text-amber-700 bg-amber-100 border border-amber-200'
              : 'text-emerald-700 bg-emerald-100 border border-emerald-200'
          }`}>
            {task.priority === 'high' ? '🔥 High' : task.priority === 'low' ? '🌱 Low' : '⚡ Medium'}
          </span>
        )}
        {task.category && (
          <span className="flex items-center gap-1 text-slate-500">
            {categoryIcons[task.category]} {task.category}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs">
        {task.due_date && (
          <span className="flex items-center gap-1 text-slate-400">
            📅 {task.due_date.split('T')[0]}
          </span>
        )}
        <div className="flex gap-1">
          {moveActions[task.status]?.map((action) => (
            <button
              key={action.status}
              onClick={() => handleMove(action.status)}
              className={`px-2.5 py-1 rounded text-[10px] font-semibold border transition-colors ${
                action.status === 'completed'
                  ? 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 hover:text-emerald-300'
                  : action.status === 'in-progress'
                  ? 'border-slate-500/30 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                  : 'border-amber-500/30 text-amber-400 hover:bg-amber-500/20 hover:text-amber-300'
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
