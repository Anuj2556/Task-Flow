const statuses = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'completed', label: 'Done' },
];

const columns = [
  { status: 'pending', title: 'To do', dot: 'bg-amber-500' },
  { status: 'in-progress', title: 'In progress', dot: 'bg-emerald-500' },
  { status: 'completed', title: 'Done', dot: 'bg-emerald-500' },
];

function TaskCard({ task, todayStr, onEdit, onDelete, onToggle, onMove, board = false }) {
  const completed = task.status === 'completed';
  const dueDate = task.due_date?.split('T')[0];
  const overdue = dueDate && dueDate < todayStr && !completed;
  const dueToday = dueDate === todayStr && !completed;
  const dateLabel = dueToday
    ? 'Today'
    : overdue
      ? 'Overdue'
      : dueDate
        ? new Date(`${dueDate}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        : '';

  return (
    <article className={`group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-emerald-200 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 ${completed ? 'opacity-75' : ''}`}>
      <div className="flex items-start gap-3">
        {!board && (
          <button
            type="button"
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${completed ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-transparent hover:border-emerald-500 dark:border-slate-600'}`}
            onClick={() => onToggle(task)}
            title={completed ? 'Mark as pending' : 'Mark as done'}
            aria-label={completed ? `Mark ${task.title} as pending` : `Mark ${task.title} as done`}
          >
            ✓
          </button>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className={`break-words text-sm font-semibold text-slate-900 dark:text-slate-100 ${completed ? 'line-through decoration-slate-400' : ''}`}>
              {task.title}
            </h3>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                title="Edit task"
                aria-label={`Edit ${task.title}`}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="m16.86 4.49 2.65 2.65M4 20l4.25-.9L19.5 7.85a1.87 1.87 0 0 0-2.65-2.65L5.1 16.95 4 20Z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => onDelete(task.id, task.title)}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                title="Delete task"
                aria-label={`Delete ${task.title}`}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                </svg>
              </button>
            </div>
          </div>

          {task.description && (
            <p className="mt-1.5 line-clamp-2 whitespace-pre-wrap break-words text-xs leading-5 text-slate-500 dark:text-slate-400">
              {task.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${task.priority === 'high' ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300' : task.priority === 'low' ? 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300' : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300'}`}>
              {task.priority || 'medium'}
            </span>
            {task.category && task.category !== 'General' && (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {task.category}
              </span>
            )}
            {dateLabel && (
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${overdue ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300' : dueToday ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300' : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                {dateLabel}
              </span>
            )}
            {!board && (
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${completed ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : task.status === 'in-progress' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'}`}>
                {task.status === 'in-progress' ? 'In progress' : completed ? 'Completed' : 'Pending'}
              </span>
            )}
          </div>

          {board && (
            <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              {task.status !== 'pending' && (
                <button type="button" onClick={() => onMove(task.id, task, 'pending')} className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700">
                  ← To do
                </button>
              )}
              {task.status !== 'in-progress' && (
                <button type="button" onClick={() => onMove(task.id, task, 'in-progress')} className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950">
                  → In progress
                </button>
              )}
              {!completed && (
                <button type="button" onClick={() => onMove(task.id, task, 'completed')} className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950">
                  ✓ Done
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default function TaskSection({
  tasks,
  filteredTasks,
  loadingTasks,
  filterStatus,
  setFilterStatus,
  filterPriority,
  setFilterPriority,
  filterCategory,
  setFilterCategory,
  sortBy,
  setSortBy,
  activeView,
  setActiveView,
  searchQuery,
  openNewTaskModal,
  openEditTaskModal,
  requestDelete,
  handleToggleStatus,
  handleMoveStatus,
  todayStr,
}) {
  const countByStatus = (status) => tasks.filter((task) => !status || task.status === status).length;
  const selectClasses = 'min-h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-200/50 sm:p-5 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/10">
      <div className="mb-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">Tasks</h2>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {tasks.filter((task) => task.status === 'completed').length} of {tasks.length} done
            </span>
          </div>
          <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-slate-950">
            {['list', 'board'].map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setActiveView(view)}
                aria-pressed={activeView === view}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${activeView === view ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}
              >
                {view === 'list' ? '≡ List' : '▦ Board'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {statuses.map((status) => (
            <button
              key={status.value || 'all'}
              type="button"
              onClick={() => setFilterStatus(status.value)}
              aria-pressed={filterStatus === status.value}
              className={`shrink-0 rounded-xl px-3 py-2 text-xs font-semibold transition ${filterStatus === status.value ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/20' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'}`}
            >
              {status.label} <span className="ml-1 opacity-75">{countByStatus(status.value)}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <select aria-label="Filter by priority" value={filterPriority} onChange={(event) => setFilterPriority(event.target.value)} className={selectClasses}>
            <option value="">All priorities</option>
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
          </select>
          <select aria-label="Filter by category" value={filterCategory} onChange={(event) => setFilterCategory(event.target.value)} className={selectClasses}>
            <option value="">All categories</option>
            {['General', 'Work', 'Personal', 'Feature', 'Bug', 'Design'].map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          <select aria-label="Sort tasks" value={sortBy} onChange={(event) => setSortBy(event.target.value)} className={selectClasses}>
            <option value="newest">Newest first</option>
            <option value="dueDate">Due date</option>
          </select>
        </div>
      </div>

      {loadingTasks ? (
        <div className="flex min-h-56 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
          <span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-emerald-200 border-t-emerald-600" />
          Loading tasks…
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-5 text-center dark:border-slate-700">
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-xl text-slate-500 dark:bg-slate-800 dark:text-slate-300" aria-hidden="true">✓</span>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{tasks.length === 0 ? 'Your workspace is clear' : 'No tasks found'}</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            {searchQuery ? `No tasks match “${searchQuery}”.` : tasks.length === 0 ? 'Add a task to get your day moving.' : 'Try changing your filters to see more tasks.'}
          </p>
          {tasks.length === 0 && (
            <button type="button" onClick={openNewTaskModal} className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700">
              Create a task
            </button>
          )}
        </div>
      ) : activeView === 'board' ? (
        <div className="grid min-w-0 gap-4 xl:grid-cols-3">
          {columns.map((column) => {
            const columnTasks = filteredTasks.filter((task) => task.status === column.status);
            return (
              <section key={column.status} className="min-w-0 rounded-xl bg-slate-50 p-3 dark:bg-slate-950/70">
                <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                    <span className={`h-2 w-2 rounded-full ${column.dot}`} />
                    {column.title}
                  </h3>
                  <span className="rounded-lg bg-white px-2 py-1 text-xs font-semibold text-slate-500 shadow-sm dark:bg-slate-900 dark:text-slate-400">{columnTasks.length}</span>
                </div>
                <div className="space-y-2.5">
                  {columnTasks.length ? columnTasks.map((task) => (
                    <TaskCard key={task.id} task={task} todayStr={todayStr} onEdit={openEditTaskModal} onDelete={requestDelete} onToggle={handleToggleStatus} onMove={handleMoveStatus} board />
                  )) : (
                    <p className="rounded-lg border border-dashed border-slate-300 px-3 py-5 text-center text-xs text-slate-400 dark:border-slate-700">No tasks here</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredTasks.map((task) => (
            <TaskCard key={task.id} task={task} todayStr={todayStr} onEdit={openEditTaskModal} onDelete={requestDelete} onToggle={handleToggleStatus} onMove={handleMoveStatus} />
          ))}
        </div>
      )}
    </section>
  );
}
