import { describe, expect, it } from 'vitest';
import { taskSummaryQuerySchema, taskUpdateBodySchema } from '../Middleware/validate.middleware';

describe('taskUpdateBodySchema', () => {
  it('accepts a status-only task update', () => {
    expect(taskUpdateBodySchema.safeParse({ status: 'completed' }).success).toBe(true);
  });

  it('rejects an invalid status', () => {
    expect(taskUpdateBodySchema.safeParse({ status: 'done' }).success).toBe(false);
  });
});

describe('taskSummaryQuerySchema', () => {
  it('accepts a calendar date for date-sensitive summary counts', () => {
    expect(taskSummaryQuerySchema.safeParse({ today: '2026-12-08' }).success).toBe(true);
  });

  it('rejects dates in an unsupported format', () => {
    expect(taskSummaryQuerySchema.safeParse({ today: '12/08/2026' }).success).toBe(false);
  });
});
