import { describe, expect, it } from 'vitest';
import { taskUpdateBodySchema } from '../Middleware/validate.middleware';

describe('taskUpdateBodySchema', () => {
  it('accepts a status-only task update', () => {
    expect(taskUpdateBodySchema.safeParse({ status: 'completed' }).success).toBe(true);
  });

  it('rejects an invalid status', () => {
    expect(taskUpdateBodySchema.safeParse({ status: 'done' }).success).toBe(false);
  });
});
