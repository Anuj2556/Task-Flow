import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['backend/src/**/*.test.js'],
    exclude: ['node_modules', 'dist', '.git'],
    setupFiles: ['./backend/src/__tests__/setup.js'],
  },
});
