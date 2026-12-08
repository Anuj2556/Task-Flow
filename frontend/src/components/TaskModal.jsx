import { useState, useEffect } from 'react';
import Select from './Select';
import DatePicker from './DatePicker';
import * as api from '../api';

const fieldClasses =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500';

const labelClasses = 'mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300';

const secondaryButton =
  'inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:w-auto dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white';

const primaryButton =
  'inline-flex w-full items-center justify-center rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto';

export default function TaskModal({
  isOpen,
  onClose,
  task,
  onSave,
}) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [saving, setSaving] = useState(false);

  // Close the modal on Escape.
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Prevent background scroll while the modal is open (important on mobile).
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);
  const [status, setStatus] = useState(task?.status || 'pending');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [category, setCategory] = useState(task?.category || 'General');
  const [dueDate, setDueDate] = useState(task?.due_date ? task.due_date.split('T')[0] : '');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setTitle(task?.title || '');
    setDescription(task?.description || '');
    setStatus(task?.status || 'pending');
    setPriority(task?.priority || 'medium');
    setCategory(task?.category || 'General');
    setDueDate(task?.due_date ? task.due_date.split('T')[0] : '');
    setError('');
  }, [isOpen, task]);

  const categories = ['General', 'Work', 'Personal', 'Feature', 'Bug', 'Design'];

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        status,
        priority,
        category,
        dueDate: dueDate || null,
      };

      if (task?.id) {
        await api.updateTask(task.id, payload);
      } else {
        await api.createTask(payload);
      }
      onClose();
      onSave();
    } catch (err) {
      setError(err.message || 'Failed to save task. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-sm sm:items-center sm:p-4 dark:bg-slate-950/70"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:rounded-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4 dark:border-slate-700">
          <h3 id="task-modal-title" className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
            {task?.id ? 'Edit task' : 'Create new task'}
          </h3>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Close modal"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="nice-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
          <div className="space-y-4 px-4 py-4 sm:px-6 sm:py-5">
            {error && (
              <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="task-title" className={labelClasses}>
                Task title <span className="text-rose-500">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={fieldClasses}
                placeholder="e.g. Design system architecture"
              />
            </div>

            <div>
              <label htmlFor="task-description" className={labelClasses}>
                Description
              </label>
              <textarea
                id="task-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={`${fieldClasses} resize-y`}
                placeholder="Key context, milestones, or notes..."
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="task-status" className={labelClasses}>Status</label>
                <Select
                  id="task-status"
                  value={status}
                  onChange={setStatus}
                  ariaLabel="Task status"
                  options={[
                    { value: 'pending', label: 'Pending' },
                    { value: 'in-progress', label: 'In Progress' },
                    { value: 'completed', label: 'Completed' },
                  ]}
                />
              </div>

              <div>
                <label htmlFor="task-due-date" className={labelClasses}>Due date</label>
                <DatePicker
                  id="task-due-date"
                  value={dueDate}
                  onChange={setDueDate}
                  ariaLabel="Task due date"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="task-priority" className={labelClasses}>Priority</label>
                <Select
                  id="task-priority"
                  value={priority}
                  onChange={setPriority}
                  ariaLabel="Task priority"
                  options={[
                    { value: 'low', label: '🌱 Low' },
                    { value: 'medium', label: '⚡ Medium' },
                    { value: 'high', label: '🔥 High' },
                  ]}
                />
              </div>

              <div>
                <label htmlFor="task-category" className={labelClasses}>Category</label>
                <Select
                  id="task-category"
                  value={category}
                  onChange={setCategory}
                  ariaLabel="Task category"
                  options={categories.map((cat) => ({
                    value: cat,
                    label:
                      cat === 'Work'
                        ? '💼 Work'
                        : cat === 'Personal'
                        ? '👤 Personal'
                        : cat === 'Feature'
                        ? '🚀 Feature'
                        : cat === 'Bug'
                        ? '🐛 Bug'
                        : cat === 'Design'
                        ? '🎨 Design'
                        : '📌 General',
                  }))}
                />
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-slate-200 px-4 py-3.5 sm:flex-row sm:justify-end sm:px-6 sm:py-4 dark:border-slate-700">
            <button type="button" onClick={onClose} className={secondaryButton}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={primaryButton}>
              {saving ? 'Saving...' : task?.id ? 'Update task' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
