
const TOKEN_KEY = 'sweety_token';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

let onUnauthorized = () => {};

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Cannot reach the server. Please check that the API is running.'
    );
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && token) {
      onUnauthorized();
    }

    const error = new Error(
      data.message || 'Something went wrong. Please try again.'
    );

    error.status = response.status;
    error.details = data.errors || {};

    throw error;
  }

  return data;
}

export const api = {
  register: (body) =>
    request('/auth/register', { method: 'POST', body }),

  login: (body) =>
    request('/auth/login', { method: 'POST', body }),

  me: () => request('/auth/me'),

  createReading: (body) =>
    request('/readings', { method: 'POST', body }),

  updateReading: (id, body) =>
    request(`/readings/${id}`, { method: 'PUT', body }),

  deleteReading: (id) =>
    request(`/readings/${id}`, { method: 'DELETE' }),

  report: (type, date) =>
    request(`/reports/${type}?date=${encodeURIComponent(date)}`),
};
