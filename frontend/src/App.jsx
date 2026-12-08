import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import Navbar from './components/Navbar';
import AuthForm from './components/AuthForm';
import MetricCard from './components/MetricCard';
import TaskList from './components/TaskList';
import KanbanBoard from './components/KanbanBoard';
import TaskModal from './components/TaskModal';
import DeleteConfirm from './components/DeleteConfirm';
import ProgressSidebar from './components/ProgressSidebar';
import Select from './components/Select';
import * as api from './api';

const EMPTY_TASK_SUMMARY = { total: 0, completed: 0, inProgress: 0, pending: 0, dueToday: 0, overdue: 0 };
const STATUS_SUMMARY_KEYS = { pending: 'pending', 'in-progress': 'inProgress', completed: 'completed' };

function updateSummaryForStatusChange(summary, fromStatus, toStatus, task, todayStr) {
  const fromKey = STATUS_SUMMARY_KEYS[fromStatus];
  const toKey = STATUS_SUMMARY_KEYS[toStatus];
  if (!fromKey || !toKey || fromStatus === toStatus) return summary;

  const updated = {
    ...summary,
    [fromKey]: Math.max(0, summary[fromKey] - 1),
    [toKey]: summary[toKey] + 1,
  };
  const dueDate = task?.due_date?.split('T')[0];
  const dueCountChange = fromStatus === 'completed' && toStatus !== 'completed'
    ? 1
    : fromStatus !== 'completed' && toStatus === 'completed'
      ? -1
      : 0;

  if (dueCountChange && dueDate === todayStr) {
    updated.dueToday = Math.max(0, summary.dueToday + dueCountChange);
  }
  if (dueCountChange && dueDate && dueDate < todayStr) {
    updated.overdue = Math.max(0, summary.overdue + dueCountChange);
  }
  return updated;
}

function updateFilteredPagination(pagination, totalChange) {
  const total = Math.max(0, pagination.total + totalChange);
  const totalPages = Math.ceil(total / pagination.limit);
  return {
    ...pagination,
    total,
    totalPages,
    page: Math.min(pagination.page, Math.max(totalPages, 1)),
  };
}

export default function App() {
  // Theme
  const [theme, setTheme] = useState(() => localStorage.getItem('taskflow_theme') || 'dark');

  // Auth state
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isRegister, setIsRegister] = useState(false);

  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [taskSummary, setTaskSummary] = useState(EMPTY_TASK_SUMMARY);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [loadedFilterStatus, setLoadedFilterStatus] = useState('');
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 50, totalPages: 0 });
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [activeView, setActiveView] = useState('list');
  const todayStr = useMemo(() => new Date().toLocaleDateString('en-CA'), []);

  // Task modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [taskError, setTaskError] = useState('');

  // Delete confirm state
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const tasksRequestId = useRef(0);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskflow_theme', theme);
  }, [theme]);

  const loadTasks = useCallback(async () => {
    const requestId = ++tasksRequestId.current;
    setLoadingTasks(true);
    try {
      const [tasksResult, summaryResult] = await Promise.allSettled([
        api.fetchTasks(filterStatus, sortBy, pagination.page, pagination.limit),
        api.fetchTaskSummary(todayStr),
      ]);
      if (requestId !== tasksRequestId.current) return;
      if (tasksResult.status === 'rejected') throw tasksResult.reason;

      const data = tasksResult.value;
      setTasks(data.tasks || []);
      setLoadedFilterStatus(filterStatus);
      setPagination({
        total: data.pagination?.total ?? 0,
        page: data.pagination?.page ?? 1,
        limit: data.pagination?.limit ?? 50,
        totalPages: data.pagination?.totalPages ?? 0
      });
      if (summaryResult.status === 'fulfilled') {
        setTaskSummary(summaryResult.value.summary);
        setTaskError('');
      } else {
        console.error(summaryResult.reason);
        setTaskError('Unable to load the progress overview. Please try again.');
      }
    } catch (err) {
      if (requestId !== tasksRequestId.current) return;
      console.error(err);
      if (err.status === 401) {
        handleLogout();
      } else {
        setTaskError('Unable to load tasks. Please check your connection and try again.');
      }
    } finally {
      if (requestId === tasksRequestId.current) setLoadingTasks(false);
    }
  }, [filterStatus, sortBy, pagination.page, pagination.limit, todayStr]);

  // Load tasks
  useEffect(() => {
    if (token) loadTasks();
  }, [token, loadTasks]);

  // Auth
  async function handleAuthSuccess(tokenValue, userValue) {
    setToken(tokenValue);
    setUser(userValue);
    localStorage.setItem('token', tokenValue);
    localStorage.setItem('user', JSON.stringify(userValue));
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setTasks([]);
    setTaskSummary(EMPTY_TASK_SUMMARY);
    setLoadedFilterStatus('');
    tasksRequestId.current += 1;
    setLoadingTasks(false);
    setIsModalOpen(false);
    setTaskToDelete(null);
  }

  function resetToFirstPage() {
    setPagination(prev => prev.page === 1 ? prev : { ...prev, page: 1 });
  }

  function handleStatusFilterChange(status) {
    setFilterStatus(status);
    resetToFirstPage();
  }

  function handleStatusChange(taskId, currentTask, nextStatus) {
    if (!currentTask || currentTask.status === nextStatus) return;

    const previousStatus = currentTask.status;
    const leavesFilteredStatus = filterStatus && previousStatus === filterStatus && nextStatus !== filterStatus;

    setTaskError('');
    setTasks(current => current.map(task =>
      task.id === taskId ? { ...task, status: nextStatus } : task
    ));
    setTaskSummary(current => updateSummaryForStatusChange(current, previousStatus, nextStatus, currentTask, todayStr));
    if (leavesFilteredStatus) {
      setPagination(current => updateFilteredPagination(current, -1));
    }

    api.updateTask(taskId, { status: nextStatus }).catch(err => {
      console.error(err);
      setTasks(current => current.map(task =>
        task.id === taskId && task.status === nextStatus
          ? { ...task, status: previousStatus }
          : task
      ));
      setTaskSummary(current => updateSummaryForStatusChange(current, nextStatus, previousStatus, currentTask, todayStr));
      if (leavesFilteredStatus) {
        setPagination(current => updateFilteredPagination(current, 1));
      }
      setTaskError(err.message || 'Unable to update task status. Please try again.');
    });
  }

  // Task helpers
  function openNewTaskModal() {
    setEditingId(null);
    setTaskError('');
    setIsModalOpen(true);
  }

  function openEditTaskModal(t) {
    setEditingId(t.id);
    setTaskError('');
    setIsModalOpen(true);
  }

  async function handleTaskSave() {
    // handled in TaskModal via onSave prop
    loadTasks();
  }

  function handleMoveStatus(taskId, currentTask, targetStatus) {
    handleStatusChange(taskId, currentTask, targetStatus);
  }

  function handleToggle(taskId, status) {
    const task = tasks.find(current => current.id === taskId);
    handleStatusChange(taskId, task, status);
  }

  function requestDelete(id, title) {
    setTaskToDelete({ id, title: title || 'this task' });
  }

  async function confirmDelete() {
    if (!taskToDelete) return;
    setDeletingId(taskToDelete.id);
    try {
      await api.deleteTask(taskToDelete.id);
      setTaskToDelete(null);
      loadTasks();
    } catch (err) {
      alert(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  // Progress counts are independent of the current task filters and page.
  const totalCount = taskSummary.total;
  const completedCount = taskSummary.completed;
  const openCount = totalCount - completedCount;
  const inProgressCount = taskSummary.inProgress;
  const pendingCount = taskSummary.pending;
  const dueTodayCount = taskSummary.dueToday;
  const overdueCount = taskSummary.overdue;

  const formattedToday = useMemo(() => {
    return new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  }, []);

  const greetingTime = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  if (!token) {
    return (
      <AuthForm
        isRegister={isRegister}
        onToggle={() => setIsRegister((prev) => !prev)}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <Navbar user={user} theme={theme} setTheme={setTheme} onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Error banner */}
        {taskError && (
          <div role="alert" className="mb-6 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200">
            {taskError}
          </div>
        )}

        {/* Greeting + CTA */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{formattedToday}</p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{greetingTime}, {user?.name || 'there'}</h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400">
              You have {openCount} open task{openCount === 1 ? '' : 's'}
              {overdueCount > 0 ? ` and ${overdueCount} overdue.` : '.'}
            </p>
          </div>
          <button
            onClick={openNewTaskModal}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 hover:bg-brand-500 transition-all sm:w-auto"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New task
          </button>
        </div>

        {/* Metrics overview */}
        <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          <MetricCard
            label="Open tasks"
            value={openCount}
            subtext="Requires your focus"
            icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            color="warning"
          />
          <MetricCard
            label="Due today"
            value={dueTodayCount}
            subtext="Requires immediate attention"
            icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            color="warning"
          />
          <MetricCard
            label="Completed"
            value={completedCount}
            subtext="All time finished"
            icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>}
            color="success"
          />
          <MetricCard
            label="Overdue"
            value={overdueCount}
            subtext={overdueCount > 0 ? 'Needs attention' : 'All up to date'}
            icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
            color="danger"
          />
        </div>

        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Left: Tasks */}
          <div className="min-w-0 flex-1">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800/50">
              <div className="flex flex-col gap-4 border-b border-slate-200 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between dark:border-slate-700">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Tasks</h2>
                  <span className="flex shrink-0 items-center whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 dark:border-slate-700 dark:bg-slate-900">
                    <span className="text-[10px] font-bold leading-5 text-slate-600 dark:text-slate-300">{completedCount} of {totalCount} done</span>
                  </span>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  {/* Search */}
                  <div className="relative w-full sm:w-52">
                    <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
                    </svg>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        resetToFirstPage();
                      }}
                      placeholder="Search tasks..."
                      aria-label="Search tasks"
                      className="min-h-[36px] w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-xs text-slate-700 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 sm:min-h-0 sm:py-1.5 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:placeholder-slate-500"
                    />
                  </div>

                  {/* Status tabs */}
                  <div className="flex flex-wrap gap-1">
                    {['', 'pending', 'in-progress', 'completed'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusFilterChange(status)}
                        className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-medium transition-colors sm:py-1.5 ${
                          filterStatus === status
                            ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        {status === '' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                        {status === '' ? ` (${totalCount})` : status === 'pending' ? ` (${pendingCount})` : status === 'in-progress' ? ` (${inProgressCount})` : ` (${completedCount})`}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="w-[calc(50%-0.25rem)] sm:w-40">
                      <Select
                        value={filterPriority}
                        onChange={(value) => {
                          setFilterPriority(value);
                          resetToFirstPage();
                        }}
                        variant="sm"
                        ariaLabel="Filter by priority"
                        options={[
                          { value: '', label: 'All priorities' },
                          { value: 'high', label: '🔥 High' },
                          { value: 'medium', label: '⚡ Medium' },
                          { value: 'low', label: '🌱 Low' },
                        ]}
                      />
                    </div>

                    <div className="w-[calc(50%-0.25rem)] sm:w-40">
                      <Select
                        value={filterCategory}
                        onChange={(value) => {
                          setFilterCategory(value);
                          resetToFirstPage();
                        }}
                        variant="sm"
                        ariaLabel="Filter by category"
                        options={[
                          { value: '', label: 'All categories' },
                          { value: 'Work', label: '💼 Work' },
                          { value: 'Personal', label: '👤 Personal' },
                          { value: 'Feature', label: '🚀 Feature' },
                          { value: 'Bug', label: '🐛 Bug' },
                          { value: 'Design', label: '🎨 Design' },
                        ]}
                      />
                    </div>

                    <div className="w-full sm:w-36">
                      <Select
                        value={sortBy}
                        onChange={(value) => {
                          setSortBy(value);
                          resetToFirstPage();
                        }}
                        variant="sm"
                        ariaLabel="Sort tasks"
                        options={[
                          { value: 'newest', label: 'Newest first' },
                          { value: 'dueDate', label: 'Due date' },
                        ]}
                      />
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => setActiveView('list')}
                        className={`flex h-9 items-center justify-center rounded-lg px-3 text-xs font-medium transition-colors ${
                          activeView === 'list'
                            ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        ≡ List
                      </button>
                      <button
                        onClick={() => setActiveView('board')}
                        className={`flex h-9 items-center justify-center rounded-lg px-3 text-xs font-medium transition-colors ${
                          activeView === 'board'
                            ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                            : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        ▦ Board
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4">
                {loadingTasks && tasks.length === 0 ? (
                  <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/30 dark:text-slate-400">
                    Loading tasks…
                  </div>
                ) : activeView === 'board' ? (
                  <KanbanBoard
                    tasks={tasks}
                    filterStatus={loadedFilterStatus}
                    filterPriority={filterPriority}
                    filterCategory={filterCategory}
                    searchQuery={searchQuery}
                    onMove={handleMoveStatus}
                    onEdit={openEditTaskModal}
                    onDelete={requestDelete}
                  />
                ) : (
                  <TaskList
                    tasks={tasks}
                    filterStatus={loadedFilterStatus}
                    filterPriority={filterPriority}
                    filterCategory={filterCategory}
                    searchQuery={searchQuery}
                    todayStr={todayStr}
                    onToggle={handleToggle}
                    onEdit={openEditTaskModal}
                    onDelete={requestDelete}
                    emptyMessage="Your workspace is clear!"
                  />
                )}
              </div>

              {/* Pagination controls */}
              {pagination.totalPages > 1 && (
                <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between">
                  <div className="text-xs text-slate-400">
                    Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} tasks
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                      disabled={pagination.page === 1}
                      className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700 hover:text-white transition-colors"
                    >
                      ← Prev
                    </button>
                    <span className="text-xs text-slate-500 font-mono">
                      {pagination.page} / {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                      disabled={pagination.page >= pagination.totalPages}
                      className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-700 hover:text-white transition-colors"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Progress sidebar */}
          <ProgressSidebar
            totalCount={totalCount}
            completedCount={completedCount}
            openCount={openCount}
            inProgressCount={inProgressCount}
            pendingCount={pendingCount}
          />
        </div>
      </main>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={editingId ? tasks.find((t) => t.id === editingId) : undefined}
        onSave={handleTaskSave}
      />

      <DeleteConfirm
        isOpen={!!taskToDelete}
        task={taskToDelete}
        onCancel={() => setTaskToDelete(null)}
        onConfirm={confirmDelete}
        deleting={deletingId === taskToDelete?.id}
      />
    </div>
  );
}
