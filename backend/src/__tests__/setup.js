// Test setup: set test env vars before any modules load
import { vi } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.PORT = '3001';
process.env.DB_HOST = 'localhost';
process.env.DB_PORT = '3306';
process.env.DB_USER = 'test';
process.env.DB_PASSWORD = 'test';
process.env.DB_NAME = 'task_manager_test';
process.env.JWT_SECRET = 'test-secret-key-at-least-32-chars-long';
process.env.JWT_EXPIRES_IN = '1h';
process.env.FRONTEND_URL = 'http://localhost:5173';
