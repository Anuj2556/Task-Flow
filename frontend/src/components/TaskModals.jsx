const fieldClasses = 'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100';
const labelClasses = 'block space-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300';
const secondaryButton = 'rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';
const primaryButton = 'rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60';

function ModalFrame({ title, onClose, children, size = 'max-w-xl' }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={`my-auto w-full ${size} overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-6">
          <h2 id="modal-title" className="text-lg font-bold tracking-tight text-slate-950 dark:text-white">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white" aria-label="Close dialog">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}

export function TaskModal({
  isOpen,
  editingId,
  title,
  setTitle,
  description,
  setDescription,
  status,
  setStatus,
  priority,
  setPriority,
  category,
  setCategory,
  dueDate,
  setDueDate,
  taskError,
  savingTask,
  handleTaskSubmit,
  closeModal,
}) {
  if (!isOpen) return null;

  return (
    <ModalFrame title={editingId ? 'Edit task' : 'Create a task'} onClose={closeModal}>
      <form onSubmit={handleTaskSubmit} className="space-y-5 p-5 sm:p-6">
        {taskError && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {taskError}
          </div>
        )}

        <label className={labelClasses}>
          <span>Task title <span className="text-rose-500">*</span></span>
          <input autoFocus type="text" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Plan the product launch" className={fieldClasses} required />
        </label>

        <label className={labelClasses}>
          <span>Description</span>
          <textarea rows="3" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add context, notes, or next steps..." className={`${fieldClasses} resize-y`} />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClasses}>
            <span>Status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)} className={fieldClasses}>
              <option value="pending">Pending</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <label className={labelClasses}>
            <span>Due date</span>
            <input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className={fieldClasses} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClasses}>
            <span>Priority</span>
            <select value={priority} onChange={(event) => setPriority(event.target.value)} className={fieldClasses}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
          <label className={labelClasses}>
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className={fieldClasses}>
              {['General', 'Work', 'Personal', 'Feature', 'Bug', 'Design'].map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
          <button type="button" onClick={closeModal} className={secondaryButton}>Cancel</button>
          <button type="submit" disabled={savingTask} className={primaryButton}>
            {savingTask ? 'Saving…' : editingId ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

export function DeleteTaskModal({ task, error, onCancel, onConfirm }) {
  if (!task) return null;

  return (
    <ModalFrame title="Delete task" onClose={onCancel} size="max-w-md">
      <div className="space-y-4 p-5 sm:p-6">
        {error && (
          <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {error}
          </div>
        )}
        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
          Are you sure you want to delete <span className="font-semibold text-slate-900 dark:text-white">“{task.title}”</span>?
        </p>
        <p className="text-xs text-rose-600 dark:text-rose-400">This action cannot be undone.</p>
        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end dark:border-slate-800">
          <button type="button" onClick={onCancel} className={secondaryButton}>Cancel</button>
          <button type="button" onClick={onConfirm} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700">Delete task</button>
        </div>
      </div>
    </ModalFrame>
  );
}
