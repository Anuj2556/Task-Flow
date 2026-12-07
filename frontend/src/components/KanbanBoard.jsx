import KanbanCard from './KanbanCard';

const COLUMNS = [
  { id: 'pending', title: 'To Do', color: 'border-amber-500/20 text-amber-400', bg: 'bg-amber-500/10' },
  { id: 'in-progress', title: 'In Progress', color: 'border-slate-500/20 text-slate-400', bg: 'bg-slate-500/10' },
  { id: 'completed', title: 'Done', color: 'border-emerald-500/20 text-emerald-400', bg: 'bg-emerald-500/10' },
];

export default function KanbanBoard({
  tasks,
  filterPriority,
  filterCategory,
  searchQuery,
  onMove,
  onEdit,
  onDelete,
}) {
  const filteredTasks = tasks.filter((t) => {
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {COLUMNS.map((col) => (
        <div key={col.id} className="flex flex-col gap-3">
          <div className={`flex items-center gap-2 rounded-lg border border-transparent px-3 py-2 ${col.bg} ${col.color}`}>
            <span className="text-sm font-semibold">{col.title}</span>
            <span className="ml-auto text-xs font-medium text-slate-400">
              {tasksByStatus[col.id].length}
            </span>
          </div>
          <div className="flex-1 min-h-[200px] flex flex-col gap-2 p-2 rounded-xl border border-slate-700 bg-slate-800/40">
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
              <div className="flex-1 flex items-center justify-center py-4">
                <span className="text-xs text-slate-500">Empty</span>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
