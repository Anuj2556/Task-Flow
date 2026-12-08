import { useState, useEffect, useMemo, useCallback } from 'react';
import Navbar from './components/Navbar';
import AuthForm from './components/AuthForm';
import MetricCard from './components/MetricCard';
import TaskList from './components/TaskList';
import KanbanBoard from './components/KanbanBoard';
import TaskModal from './components/TaskModal';
import DeleteConfirm from './components/DeleteConfirm';
import ProgressSidebar from './components/ProgressSidebar';
import * as api from './api';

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
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 50, totalPages: 0 });
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [activeView, setActiveView] = useState('list');

  // Task modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [taskError, setTaskError] = useState('');

  // Delete confirm state
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Apply theme
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('taskflow_theme', theme);
  }, [theme]);

  // Reset page when filters change
  useEffect(() => {
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [filterStatus, sortBy, filterPriority, filterCategory, searchQuery]);

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      const data = await api.fetchTasks(filterStatus, sortBy, pagination.page, pagination.limit);
      setTasks(data.tasks || []);
      setPagination({
        total: data.pagination?.total ?? 0,
        page: data.pagination?.page ?? 1,
        limit: data.pagination?.limit ?? 50,
        totalPages: data.pagination?.totalPages ?? 0
      });
      setTaskError('');
    } catch (err) {
      console.error(err);
      if (err.status === 401 || err.message?.includes('token') || err.message?.includes('denied')) {
        handleLogout();
      } else {
        setTaskError('Unable to load tasks. Please check your connection and try again.');
      }
    } finally {
      setLoadingTasks(false);
    }
  }, [filterStatus, sortBy, pagination.page, pagination.limit]);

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
    setIsModalOpen(false);
    setTaskToDelete(null);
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

  async function handleMoveStatus(taskId, currentTask, targetStatus) {
    try {
      await api.updateTask(taskId, {
        title: currentTask.title,
        description: currentTask.description,
        status: targetStatus,
        priority: currentTask.priority || 'medium',
        category: currentTask.category || 'General',
        dueDate: currentTask.due_date ? currentTask.due_date.split('T')[0] : null,
      });
      loadTasks();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleToggle(taskId, status) {
    try {
      await api.updateTask(taskId, { status });
      loadTasks();
    } catch (err) {
      console.error(err);
    }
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

  // Metrics (total count from pagination metadata; per-status counts from current page)
  const todayStr = useMemo(() => new Date().toLocaleDateString('en-CA'), []);
  const totalCount = pagination.total;
  const completedCount = tasks.filter((t) => t.status === 'completed').length;
  const openCount = totalCount - completedCount;
  const inProgressCount = tasks.filter((t) => t.status === 'in-progress').length;
  const pendingCount = tasks.filter((t) => t.status === 'pending').length;
  const dueTodayCount = tasks.filter(
    (t) => t.due_date && t.due_date.split('T')[0] === todayStr && t.status !== 'completed'
  ).length;
  const overdueCount = tasks.filter(
    (t) => t.due_date && t.due_date.split('T')[0] < todayStr && t.status !== 'completed'
  ).length;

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
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <Navbar user={user} theme={theme} setTheme={setTheme} onLogout={handleLogout} />

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Error banner */}
        {taskError && (
          <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-red-200 text-sm">
            {taskError}
          </div>
        )}

        {/* Greeting + CTA */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{formattedToday}</p>
            <h1 className="text-2xl font-bold text-slate-100">{greetingTime}, {user?.name || 'there'}</h1>
            <p className="mt-1 text-slate-400">
              You have {openCount} open task{openCount === 1 ? '' : 's'}
              {overdueCount > 0 ? ` and ${overdueCount} overdue.` : '.'}
            </p>
          </div>
          <button
            onClick={openNewTaskModal}
            className="flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 hover:bg-brand-500 transition-all"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New task
          </button>
        </div>

        {/* Metrics overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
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

        <div className="flex lg:flex-row gap-8">
          {/* Left: Tasks */}
          <div className="flex-1">
            <div className="rounded-xl border border-slate-700 bg-slate-800/50 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-slate-100">Tasks</h2>
                  <span className="flex h-6 items-center rounded-full border border-slate-700 bg-slate-900 px-2 py-0.5">
                    <span className="text-[10px] font-bold text-slate-300">{completedCount} of {totalCount} done</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Status tabs */}
                  <div className="flex gap-1">
                    {['', 'pending', 'in-progress', 'completed'].map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          filterStatus === status
                            ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        {status === '' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                        {status === '' ? ` (${totalCount})` : status === 'pending' ? ` (${pendingCount})` : status === 'in-progress' ? ` (${inProgressCount})` : ` (${completedCount})`}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <select
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="">All priorities</option>
                      <option value="high">🔥 High</option>
                      <option value="medium">⚡ Medium</option>
                      <option value="low">🌱 Low</option>
                    </select>

                    <select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                      className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="">All categories</option>
                      <option value="Work">💼 Work</option>
                      <option value="Personal">👤 Personal</option>
                      <option value="Feature">🚀 Feature</option>
                      <option value="Bug">🐛 Bug</option>
                      <option value="Design">🎨 Design</option>
                    </select>

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                    >
                      <option value="newest">Newest first</option>
                      <option value="dueDate">Due date</option>
                    </select>

                    <div className="flex gap-1">
                      <button
                        onClick={() => setActiveView('list')}
                        className={`flex h-9 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                          activeView === 'list'
                            ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        ≡ List
                      </button>
                      <button
                        onClick={() => setActiveView('board')}
                        className={`flex h-9 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                          activeView === 'board'
                            ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                        }`}
                      >
                        ▦ Board
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4">
                {loadingTasks ? (
                  <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-700 bg-slate-800/30 text-slate-500">
                    Loading tasks…
                  </div>
                ) : activeView === 'board' ? (
                  <KanbanBoard
                    tasks={tasks}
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
                    filterStatus={filterStatus}
                    filterPriority={filterPriority}
                    filterCategory={filterCategory}
                    searchQuery={searchQuery}
                    todayStr={todayStr}
                    setFilterStatus={setFilterStatus}
                    setFilterPriority={setFilterPriority}
                    setFilterCategory={setFilterCategory}
                    setSearchQuery={setSearchQuery}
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
