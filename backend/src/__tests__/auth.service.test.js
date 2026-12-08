import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { registerUser, loginUser } from '../Services/auth.service';

describe('Auth Service', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('registerUser', () => {
    it('should register a new user successfully', async () => {
      const repo = {
        findUserByEmail: vi.fn(() => Promise.resolve(null)),
        createUser: vi.fn(() => Promise.resolve({ insertId: 1 })),
      };

      const result = await registerUser('Test User', 'test@example.com', 'password123', repo);

      expect(repo.findUserByEmail).toHaveBeenCalledWith('test@example.com');
      expect(repo.createUser).toHaveBeenCalledWith(
        'Test User',
        'test@example.com',
        expect.stringMatching(/^\$2[ab]\$/) // bcrypt hash
      );
      expect(result.token).toBeDefined();
      expect(result.user).toEqual({
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      });
    });

    it('should throw EMAIL ALREADY EXISTS if email is taken', async () => {
      const repo = {
        findUserByEmail: vi.fn(() => Promise.resolve({ id: 1, email: 'test@example.com' })),
        createUser: vi.fn(),
      };

      await expect(
        registerUser('Test User', 'test@example.com', 'password123', repo)
      ).rejects.toThrow('EMAIL ALREADY EXISTS');
    });

    it('should normalize email to lowercase before checking', async () => {
      const repo = {
        findUserByEmail: vi.fn(() => Promise.resolve(null)),
        createUser: vi.fn(() => Promise.resolve({ insertId: 1 })),
      };

      await registerUser('Test User', 'TEST@Example.COM', 'password123', repo);

      expect(repo.findUserByEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should return token and user on success', async () => {
      const repo = {
        findUserByEmail: vi.fn(() => Promise.resolve(null)),
        createUser: vi.fn(() => Promise.resolve({ insertId: 42 })),
      };

      const result = await registerUser('Test User', 'test@example.com', 'password123', repo);

      expect(result.token).toBeDefined();
      expect(typeof result.token).toBe('string');
      expect(result.user).toEqual({
        id: 42,
        name: 'Test User',
        email: 'test@example.com',
      });
    });
  });

  describe('loginUser', () => {
    const hashedPassword = '$2a$10$hashedpasswordhashhere';

    it('should throw Invalid_Credentials for unknown user', async () => {
      const repo = {
        findUserByEmail: vi.fn(() => Promise.resolve(null)),
      };

      await expect(
        loginUser('unknown@example.com', 'password123', repo)
      ).rejects.toThrow('Invalid_Credentials');
    });

    it('should throw Invalid_Credentials for wrong password', async () => {
      const repo = {
        findUserByEmail: vi.fn(() => Promise.resolve({
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          password: hashedPassword,
        })),
      };

      const bcrypt = require('bcryptjs');
      vi.spyOn(bcrypt, 'compare').mockResolvedValue(false);

      await expect(
        loginUser('test@example.com', 'wrongpassword', repo)
      ).rejects.toThrow('Invalid_Credentials');
    });

    it('should return token and user on success', async () => {
      const repo = {
        findUserByEmail: vi.fn(() => Promise.resolve({
          id: 1,
          name: 'Test User',
          email: 'test@example.com',
          password: hashedPassword,
        })),
      };

      const bcrypt = require('bcryptjs');
      vi.spyOn(bcrypt, 'compare').mockResolvedValue(true);

      const result = await loginUser('test@example.com', 'password123', repo);

      expect(result.token).toBeDefined();
      expect(result.user).toEqual({
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      });
    });
  });
});
