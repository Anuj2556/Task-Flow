import { useEffect } from 'react';

export default function DeleteConfirm({
  isOpen,
  task,
  onCancel,
  onConfirm,
  deleting,
}) {
  // Prevent background scroll while the dialog is open.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-sm sm:items-center sm:p-4 dark:bg-slate-950/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up sm:rounded-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="border-b border-slate-200 px-4 py-3.5 sm:px-6 sm:py-4 dark:border-slate-700">
          <h3 id="delete-modal-title" className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
            Delete task
          </h3>
        </div>
        <div className="px-4 py-4 sm:px-6 sm:py-5">
          <p className="text-sm leading-6 text-slate-700 dark:text-slate-300">
            Are you sure you want to permanently delete{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-100">“{task?.title}”</span>?
          </p>
          <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">This action cannot be undone.</p>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-slate-200 px-4 py-3.5 sm:flex-row sm:justify-end sm:px-6 sm:py-4 dark:border-slate-700">
          <button
            onClick={onCancel}
            className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:w-auto dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex w-full items-center justify-center rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {deleting ? 'Deleting...' : 'Delete task'}
          </button>
        </div>
      </div>
    </div>
  );
}
