import KanbanCard from './KanbanCard';

const COLUMNS = [
  { id: 'pending', title: 'To Do', color: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-400' },
  { id: 'in-progress', title: 'In Progress', color: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-500/20 dark:bg-slate-500/10 dark:text-slate-400' },
  { id: 'completed', title: 'Done', color: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400' },
];

export default function KanbanBoard({
  tasks,
  filterStatus,
  filterPriority,
  filterCategory,
  searchQuery,
  onMove,
  onEdit,
  onDelete,
}) {
  const filteredTasks = tasks.filter((t) => {
    if (filterStatus && t.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title?.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }
    if (filterPriority && t.priority !== filterPriority) return false;
    if (filterCategory && t.category !== filterCategory) return false;
    return true;
  });

  const tasksByStatus = {
    pending: filteredTasks.filter((t) => t.status === 'pending'),
    'in-progress': filteredTasks.filter((t) => t.status === 'in-progress'),
    completed: filteredTasks.filter((t) => t.status === 'completed'),
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {COLUMNS.map((col) => (
        <div key={col.id} className="flex flex-col gap-3">
          <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${col.color}`}>
            <span className="text-sm font-semibold">{col.title}</span>
            <span className="ml-auto rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold dark:bg-slate-900/50">
              {tasksByStatus[col.id].length}
            </span>
          </div>
          <div className="flex min-h-[160px] flex-1 flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800/40">
            {tasksByStatus[col.id].map((t) => (
              <KanbanCard
                key={t.id}
                task={t}
                onMove={(id, task, status) => onMove(id, task, status)}
                onEdit={() => onEdit(t)}
                onDelete={(id, title) => onDelete(id, title)}
              />
            ))}
            {tasksByStatus[col.id].length === 0 && (
              <div className="flex flex-1 items-center justify-center py-4">
                <span className="text-xs text-slate-400 dark:text-slate-500">Empty</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
