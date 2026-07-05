import { ensureBackendReady } from './wakeBackend';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const RETRYABLE_STATUSES = new Set([502, 503, 504]);
const MAX_RETRIES = 3;

class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const getToken = () => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const request = async (endpoint, options = {}, attempt = 0) => {
  if (attempt === 0) {
    await ensureBackendReady();
  }

  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (RETRYABLE_STATUSES.has(res.status) && attempt < MAX_RETRIES) {
        await sleep(1500 * (attempt + 1));
        return request(endpoint, options, attempt + 1);
      }

      throw new ApiError(data.message || 'Something went wrong', res.status);
    }

    return data;
  } catch (err) {
    if (err.name === 'AbortError') {
      if (attempt < MAX_RETRIES) {
        await sleep(1500 * (attempt + 1));
        return request(endpoint, options, attempt + 1);
      }
      throw new ApiError('Request timed out — server may be waking up. Try again.', 0);
    }

    if (err instanceof ApiError) throw err;

    if (attempt < MAX_RETRIES) {
      await sleep(1500 * (attempt + 1));
      return request(endpoint, options, attempt + 1);
    }

    throw new ApiError('Cannot reach server — it may be waking up. Refresh and wait a few seconds.', 0);
  } finally {
    clearTimeout(timeout);
  }
};

export const api = {
  auth: {
    register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
    login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    me: () => request('/auth/me'),
    changePassword: (body) => request('/auth/password', { method: 'PUT', body: JSON.stringify(body) }),
  },

  projects: {
    list: () => request('/projects'),
    get: (id) => request(`/projects/${id}`),
    create: (body) => request('/projects', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
    addMember: (id, email) => request(`/projects/${id}/members`, { method: 'POST', body: JSON.stringify({ email }) }),
    removeMember: (id, userId) => request(`/projects/${id}/members/${userId}`, { method: 'DELETE' }),
  },

  tasks: {
    list: (projectId) => request(`/tasks/projects/${projectId}/tasks`),
    create: (projectId, body) => request(`/tasks/projects/${projectId}/tasks`, { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    updateStatus: (id, body) => request(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify(body) }),
    delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  },

  users: {
    available: (projectId) => request(`/users?projectId=${projectId}`),
  },
};

export { ApiError };
