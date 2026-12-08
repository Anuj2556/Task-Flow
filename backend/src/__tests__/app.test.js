import { afterEach, describe, it, expect, vi } from 'vitest';
import request from 'supertest';

import app from '../app.js';
import db from '../Config/db.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('GET /health', () => {
  it('returns status ok when the database responds', async () => {
    vi.spyOn(db, 'query').mockResolvedValue([[], []]);
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('reports unavailable when the database query fails', async () => {
    vi.spyOn(db, 'query').mockRejectedValue(new Error('database offline'));
    vi.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(app).get('/health');

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'error', message: 'Database unavailable' });
  });
});

describe('404 handler', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Route not found');
  });
});
