import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from './api';
import AuthScreen from './components/AuthScreen';
import DashboardHeader from './components/DashboardHeader';
import DashboardSummary from './components/DashboardSummary';
import ProgressOverview from './components/ProgressOverview';
import TaskSection from './components/TaskSection';
import { DeleteTaskModal, TaskModal } from './components/TaskModals';

export default function App() {
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('taskflow_theme') === 'light' ? 'light' : 'dark'
  ));
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    if (!saved) return null;

    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error('Could not parse saved user data; clearing it.', error);
      localStorage.removeItem('user');
      return null;
    }
  });
  const [isRegister, setIsRegister] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeView, setActiveView] = useState('list');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('medium');
  const [category, setCategory] = useState('General');
  const [dueDate, setDueDate] = useState('');
  const [taskError, setTaskError] = useState('');
  const [taskActionError, setTaskActionError] = useState('');
  const [savingTask, setSavingTask] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('taskflow_theme', theme);
  }, [theme]);

  const loadTasks = useCallback(async () => {
    setLoadingTasks(true);
    try {
      // Fetch the complete task set so dashboard metrics stay stable across filters.
      const data = await api.fetchTasks('', sortBy);
      setTasks(data);
      setTaskActionError('');
    } catch (error) {
      console.error(error);
      if (error.statusCode === 401) {
        handleLogout();
      } else {
        setTaskActionError(error.message);
      }
    } finally {
      setLoadingTasks(false);
    }
  }, [sortBy]);

  useEffect(() => {
    if (token) loadTasks();
  }, [token, loadTasks]);

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const data = isRegister
        ? await api.register(authName, authEmail, authPassword)
        : await api.login(authEmail, authPassword);
      setToken(data.token);
      setUser(data.user);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setTasks([]);
    setIsModalOpen(false);
    setTaskToDelete(null);
    setTaskActionError('');
    setDeleteError('');
  }

  function toggleAuthMode() {
    setIsRegister((value) => !value);
    setAuthError('');
  }

  function openNewTaskModal() {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setStatus('pending');
    setPriority('medium');
    setCategory('General');
    setDueDate('');
    setTaskError('');
    setIsModalOpen(true);
  }

  function openEditTaskModal(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setDescription(task.description || '');
    setStatus(task.status);
    setPriority(task.priority || 'medium');
    setCategory(task.category || 'General');
    setDueDate(task.due_date ? task.due_date.split('T')[0] : '');
    setTaskError('');
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingId(null);
    setTaskError('');
  }

  async function handleTaskSubmit(event) {
    event.preventDefault();
    setTaskError('');
    setSavingTask(true);
    try {
      const payload = {
        title,
        description,
        status,
        priority,
        category,
        dueDate: dueDate || null,
      };
      if (editingId) {
        await api.updateTask(editingId, payload);
      } else {
        await api.createTask(payload);
      }
      closeModal();
      await loadTasks();
    } catch (error) {
      if (error.statusCode === 401) {
        handleLogout();
      } else {
        setTaskError(error.message);
      }
    } finally {
      setSavingTask(false);
    }
  }

  async function handleToggleStatus(task) {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await api.updateTask(task.id, {
        title: task.title,
        description: task.description,
        status: nextStatus,
        priority: task.priority || 'medium',
        category: task.category || 'General',
        dueDate: task.due_date ? task.due_date.split('T')[0] : null,
      });
      await loadTasks();
    } catch (error) {
      console.error(error);
      if (error.statusCode === 401) {
        handleLogout();
      } else {
        setTaskActionError(error.message);
      }
    }
  }

  function requestDelete(id, taskTitle) {
    setDeleteError('');
    setTaskToDelete({ id, title: taskTitle || 'this task' });
  }

  function cancelDelete() {
    setTaskToDelete(null);
    setDeleteError('');
  }

  async function confirmDelete() {
    if (!taskToDelete) return;
    try {
      await api.deleteTask(taskToDelete.id);
      cancelDelete();
      await loadTasks();
    } catch (error) {
      if (error.statusCode === 401) {
        handleLogout();
      } else {
        setDeleteError(error.message);
      }
    }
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
      await loadTasks();
    } catch (error) {
      console.error(error);
      if (error.statusCode === 401) {
        handleLogout();
      } else {
        setTaskActionError(error.message);
      }
    }
  }

  const todayStr = useMemo(() => {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${today.getFullYear()}-${month}-${day}`;
  }, []);

  const formattedToday = useMemo(() => new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }), []);

  const greetingTime = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  }, []);

  const completedCount = tasks.filter((task) => task.status === 'completed').length;
  const inProgressCount = tasks.filter((task) => task.status === 'in-progress').length;
  const pendingCount = tasks.filter((task) => task.status === 'pending').length;
  const totalCount = tasks.length;
  const openCount = totalCount - completedCount;
  const dueTodayCount = tasks.filter((task) => (
    task.due_date?.split('T')[0] === todayStr && task.status !== 'completed'
  )).length;
  const overdueCount = tasks.filter((task) => (
    task.due_date?.split('T')[0] < todayStr && task.status !== 'completed'
  )).length;
  const completionPercentage = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    if (filterStatus && task.status !== filterStatus) return false;
    if (filterPriority && task.priority !== filterPriority) return false;
    if (filterCategory && task.category !== filterCategory) return false;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const matchesTitle = task.title?.toLowerCase().includes(query);
      const matchesDescription = task.description?.toLowerCase().includes(query);
      if (!matchesTitle && !matchesDescription) return false;
    }
    return true;
  }), [tasks, filterStatus, filterPriority, filterCategory, searchQuery]);

  if (!token) {
    return (
      <AuthScreen
        isRegister={isRegister}
        toggleAuthMode={toggleAuthMode}
        authError={authError}
        handleAuthSubmit={handleAuthSubmit}
        authName={authName}
        setAuthName={setAuthName}
        authEmail={authEmail}
        setAuthEmail={setAuthEmail}
        authPassword={authPassword}
        setAuthPassword={setAuthPassword}
        authLoading={authLoading}
        theme={theme}
        setTheme={setTheme}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <DashboardHeader
        theme={theme}
        setTheme={setTheme}
        user={user}
        handleLogout={handleLogout}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {taskActionError && (
          <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
            {taskActionError}
          </div>
        )}
        <DashboardSummary
          formattedToday={formattedToday}
          greetingTime={greetingTime}
          user={user}
          openCount={openCount}
          overdueCount={overdueCount}
          dueTodayCount={dueTodayCount}
          completedCount={completedCount}
          openNewTaskModal={openNewTaskModal}
        />

        <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px] xl:gap-6">
          <TaskSection
            tasks={tasks}
            filteredTasks={filteredTasks}
            loadingTasks={loadingTasks}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterPriority={filterPriority}
            setFilterPriority={setFilterPriority}
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            sortBy={sortBy}
            setSortBy={setSortBy}
            activeView={activeView}
            setActiveView={setActiveView}
            searchQuery={searchQuery}
            openNewTaskModal={openNewTaskModal}
            openEditTaskModal={openEditTaskModal}
            requestDelete={requestDelete}
            handleToggleStatus={handleToggleStatus}
            handleMoveStatus={handleMoveStatus}
            todayStr={todayStr}
          />
          <ProgressOverview
            totalCount={totalCount}
            completedCount={completedCount}
            inProgressCount={inProgressCount}
            pendingCount={pendingCount}
            openCount={openCount}
            completionPercentage={completionPercentage}
          />
        </div>
      </main>

      <TaskModal
        isOpen={isModalOpen}
        editingId={editingId}
        title={title}
        setTitle={setTitle}
        description={description}
        setDescription={setDescription}
        status={status}
        setStatus={setStatus}
        priority={priority}
        setPriority={setPriority}
        category={category}
        setCategory={setCategory}
        dueDate={dueDate}
        setDueDate={setDueDate}
        taskError={taskError}
        savingTask={savingTask}
        handleTaskSubmit={handleTaskSubmit}
        closeModal={closeModal}
      />
      <DeleteTaskModal
        task={taskToDelete}
        error={deleteError}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
