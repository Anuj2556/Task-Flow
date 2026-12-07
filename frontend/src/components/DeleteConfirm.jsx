export default function DeleteConfirm({
  isOpen,
  task,
  onCancel,
  onConfirm,
  deleting,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" aria-modal="true" role="dialog">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onCancel} />

      <div className="relative flex max-w-md w-full items-center justify-center p-4">
        <div className="w-full bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl animate-slide-up">
          <div className="px-6 py-4 border-b border-slate-700">
            <h3 className="text-lg font-semibold text-slate-100">Delete task</h3>
          </div>
          <div className="px-6 py-5">
            <p className="text-slate-300">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-slate-100">“{task.title}”</span>?
            </p>
            <p className="mt-1 text-xs text-slate-500">This action cannot be undone.</p>
          </div>
          <div className="px-6 py-4 border-t border-slate-700 flex justify-end gap-3">
            <button
              onClick={onCancel}
              className="flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={deleting}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-500/25 hover:bg-red-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
            >
              {deleting ? 'Deleting...' : 'Delete task'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
