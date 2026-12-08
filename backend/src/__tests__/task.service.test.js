import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  createTask,
  getAllTasks,
  getTaskSummary,
  getTaskById,
  updateTask,
  deleteTask,
} from '../Services/task.service';

const userId = 1;

describe('Task Service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('createTask', () => {
    it('should throw TITLE_REQUIRED for empty title', async () => {
      const repo = { createTask: vi.fn() };
      await expect(
        createTask(userId, { title: '', description: 'desc' }, repo)
      ).rejects.toThrow('TITLE_REQUIRED');
    });

    it('should throw TITLE_REQUIRED for whitespace-only title', async () => {
      const repo = { createTask: vi.fn() };
      await expect(
        createTask(userId, { title: '   ', description: 'desc' }, repo)
      ).rejects.toThrow('TITLE_REQUIRED');
    });

    it('should throw INVALID_STATUS for invalid status', async () => {
      const repo = { createTask: vi.fn() };
      await expect(
        createTask(userId, { title: 'Test', status: 'invalid' }, repo)
      ).rejects.toThrow('INVALID_STATUS');
    });

    it('should throw INVALID_PRIORITY for invalid priority', async () => {
      const repo = { createTask: vi.fn() };
      await expect(
        createTask(userId, { title: 'Test', priority: 'urgent' }, repo)
      ).rejects.toThrow('INVALID_PRIORITY');
    });

    it('should return created task with defaults', async () => {
      const repo = {
        createTask: vi.fn(() => Promise.resolve({ insertId: 5 })),
      };

      const result = await createTask(userId, { title: 'Test Task' }, repo);

      expect(repo.createTask).toHaveBeenCalledWith(
        userId,
        'Test Task',
        '',
        'pending',
        'medium',
        'General',
        null
      );
      expect(result.id).toBe(5);
      expect(result.title).toBe('Test Task');
      expect(result.status).toBe('pending');
      expect(result.priority).toBe('medium');
      expect(result.category).toBe('General');
    });

    it('should create task with all fields provided', async () => {
      const repo = {
        createTask: vi.fn(() => Promise.resolve({ insertId: 10 })),
      };

      await createTask(userId, {
        title: 'Task',
        description: 'Desc',
        status: 'completed',
        priority: 'high',
        category: 'Work',
        dueDate: '2025-12-31',
      }, repo);

      expect(repo.createTask).toHaveBeenCalledWith(
        userId,
        'Task',
        'Desc',
        'completed',
        'high',
        'Work',
        '2025-12-31'
      );
    });
  });

  describe('getAllTasks', () => {
    it('should throw INVALID_STATUS for invalid status filter', async () => {
      const repo = { findTasksByUserId: vi.fn() };
      await expect(
        getAllTasks(userId, { status: 'invalid' }, repo)
      ).rejects.toThrow('INVALID_STATUS');
    });

    it('should pass status and sortBy filters to repository', async () => {
      const repo = {
        findTasksByUserId: vi.fn(() => Promise.resolve([])),
      };

      await getAllTasks(userId, { status: 'completed', sortBy: 'dueDate' }, repo);

      expect(repo.findTasksByUserId).toHaveBeenCalledWith(userId, {
        status: 'completed',
        sortBy: 'dueDate',
      });
    });

    it('should pass an empty filter object when no query is given', async () => {
      const repo = {
        findTasksByUserId: vi.fn(() => Promise.resolve([])),
      };

      await getAllTasks(userId, {}, repo);

      expect(repo.findTasksByUserId).toHaveBeenCalledWith(userId, {});
    });
  });

  describe('getTaskSummary', () => {
    it('returns counts for all tasks belonging to the user', async () => {
      const today = '2026-12-08';
      const summary = {
        total: 8,
        completed: 3,
        inProgress: 2,
        pending: 3,
        dueToday: 1,
        overdue: 2,
      };
      const repo = {
        getTaskSummaryByUserId: vi.fn(() => Promise.resolve(summary)),
      };

      await expect(getTaskSummary(userId, today, repo)).resolves.toEqual(summary);
      expect(repo.getTaskSummaryByUserId).toHaveBeenCalledWith(userId, today);
    });
  });

  describe('getTaskById', () => {
    it('should throw TASK_NOT_FOUND if task does not exist', async () => {
      const repo = {
        findTaskByIdAndUserId: vi.fn(() => Promise.resolve(null)),
      };
      await expect(getTaskById(999, userId, repo)).rejects.toThrow('TASK_NOT_FOUND');
    });

    it('should return task if found', async () => {
      const repo = {
        findTaskByIdAndUserId: vi.fn(() => Promise.resolve({
          id: 5,
          user_id: userId,
          title: 'My Task',
          status: 'pending',
        })),
      };

      const result = await getTaskById(5, userId, repo);
      expect(result).toEqual({
        id: 5,
        user_id: userId,
        title: 'My Task',
        status: 'pending',
      });
    });
  });

  describe('updateTask', () => {
    it('should throw TASK_NOT_FOUND if task does not exist', async () => {
      const repo = {
        findTaskByIdAndUserId: vi.fn(() => Promise.resolve(null)),
        updateTask: vi.fn(),
      };
      await expect(
        updateTask(999, userId, { title: 'New' }, repo)
      ).rejects.toThrow('TASK_NOT_FOUND');
    });

    it('should throw TITLE_REQUIRED if title becomes empty', async () => {
      const repo = {
        findTaskByIdAndUserId: vi.fn(() => Promise.resolve({
          id: 5,
          user_id: userId,
          title: 'Old Title',
          description: '',
          status: 'pending',
          priority: 'medium',
          category: 'General',
          due_date: null,
        })),
        updateTask: vi.fn(),
      };
      await expect(
        updateTask(5, userId, { title: '   ' }, repo)
      ).rejects.toThrow('TITLE_REQUIRED');
    });

    it('should throw INVALID_STATUS for invalid status', async () => {
      const repo = {
        findTaskByIdAndUserId: vi.fn(() => Promise.resolve({
          id: 5,
          user_id: userId,
          title: 'Old Title',
          description: '',
          status: 'pending',
          priority: 'medium',
          category: 'General',
          due_date: null,
        })),
        updateTask: vi.fn(),
      };
      await expect(
        updateTask(5, userId, { status: 'invalid' }, repo)
      ).rejects.toThrow('INVALID_STATUS');
    });

    it('should pass all fields to repository on update', async () => {
      const repo = {
        findTaskByIdAndUserId: vi.fn(() => Promise.resolve({
          id: 5,
          user_id: userId,
          title: 'Old Title',
          description: 'Old desc',
          status: 'pending',
          priority: 'medium',
          category: 'General',
          due_date: null,
        })),
        updateTask: vi.fn(() => Promise.resolve({})),
      };

      await updateTask(5, userId, {
        title: 'New Title',
        description: 'New desc',
        status: 'completed',
        priority: 'high',
        category: 'Work',
        dueDate: '2025-12-31',
      }, repo);

      expect(repo.updateTask).toHaveBeenCalledWith(
        5,
        userId,
        'New Title',
        'New desc',
        'completed',
        'high',
        'Work',
        '2025-12-31'
      );
    });
  });

  describe('deleteTask', () => {
    it('should throw TASK_NOT_FOUND if task does not exist', async () => {
      const repo = {
        findTaskByIdAndUserId: vi.fn(() => Promise.resolve(null)),
        deleteTask: vi.fn(),
      };
      await expect(deleteTask(999, userId, repo)).rejects.toThrow('TASK_NOT_FOUND');
    });

    it('should call deleteTask repository method', async () => {
      const repo = {
        findTaskByIdAndUserId: vi.fn(() => Promise.resolve({
          id: 5,
          user_id: userId,
          title: 'To Delete',
        })),
        deleteTask: vi.fn(() => Promise.resolve({})),
      };

      await deleteTask(5, userId, repo);
      expect(repo.deleteTask).toHaveBeenCalledWith(5, userId);
    });
  });
});
