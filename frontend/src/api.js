const API_ORIGIN = import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || '';
const BASE_URL = `${API_ORIGIN}/api`;

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function getAuthHeader() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse(res, defaultErrorMsg) {
  let data = null;
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    try {
      data = await res.json();
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 504 || res.status === 502) {
      throw new ApiError('The API server is unavailable. Please try again later.', res.status);
    }
    const message = data && data.message ? data.message : `${defaultErrorMsg} (Status: ${res.status})`;
    throw new ApiError(message, res.status);
  }

  return data;
}

export async function register(name, email, password) {
  let res;
  try {
    res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
  } catch {
    throw new Error('Unable to connect to the API server. Please try again later.');
  }
  return await handleResponse(res, 'Registration failed');
}

export async function login(email, password) {
  let res;
  try {
    res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
  } catch {
    throw new Error('Unable to connect to the API server. Please try again later.');
  }
  return await handleResponse(res, 'Login failed');
}

export async function fetchTasks(statusFilter = '', sortBy = '', page = 1, limit = 50) {
  const params = new URLSearchParams();
  if (statusFilter) params.append('status', statusFilter);
  if (sortBy) params.append('sortBy', sortBy);
  params.append('page', page);
  params.append('limit', limit);

  const url = `${BASE_URL}/tasks${params.toString() ? '?' + params.toString() : ''}`;
  const res = await fetch(url, {
    headers: { ...getAuthHeader() }
  });
  return await handleResponse(res, 'Failed to fetch tasks');
}

export async function fetchTaskSummary(today) {
  const params = new URLSearchParams({ today });
  const res = await fetch(`${BASE_URL}/tasks/summary?${params.toString()}`, {
    headers: { ...getAuthHeader() }
  });
  return await handleResponse(res, 'Failed to fetch task summary');
}

export async function createTask(taskData) {
  const res = await fetch(`${BASE_URL}/tasks`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    },
    body: JSON.stringify(taskData)
  });
  const data = await handleResponse(res, 'Failed to create task');
  return data?.task;
}

export async function updateTask(id, updateData) {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeader()
    },
    body: JSON.stringify(updateData)
  });
  const data = await handleResponse(res, 'Failed to update task');
  return data?.task;
}

export async function deleteTask(id) {
  const res = await fetch(`${BASE_URL}/tasks/${id}`, {
    method: 'DELETE',
    headers: { ...getAuthHeader() }
  });
  return await handleResponse(res, 'Failed to delete task');
}
