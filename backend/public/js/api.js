// api.js — thin fetch wrapper for talking to the Express backend.
// Exposes a global `api` object used by the rest of the app.

const API_BASE = '/api';

async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };

  if (auth) {
    const token = localStorage.getItem('token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    // fetch throws on network failure (server down, CORS, offline, etc.)
    const err = new Error('Could not reach the server. Is the backend running?');
    err.isNetworkError = true;
    throw err;
  }

  let data = null;
  try {
    data = await response.json();
  } catch (_) {
    // No JSON body (e.g. some 204s) — leave data as null
  }

  if (!response.ok) {
    if (response.status === 401) {
      // Token invalid/expired — clear local session
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    const message = (data && data.message) || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return data;
}

const api = {
  // ----- auth -----
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  getMe: () => apiRequest('/auth/me', { auth: true }),

  // ----- posts -----
  getPosts: ({ page = 1, limit = 10, search = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.set('search', search);
    return apiRequest(`/posts?${params.toString()}`);
  },
  getPost: (id) => apiRequest(`/posts/${id}`),
  createPost: (payload) => apiRequest('/posts', { method: 'POST', body: payload, auth: true }),
  updatePost: (id, payload) => apiRequest(`/posts/${id}`, { method: 'PUT', body: payload, auth: true }),
  deletePost: (id) => apiRequest(`/posts/${id}`, { method: 'DELETE', auth: true }),

  // ----- comments -----
  getComments: (postId) => apiRequest(`/posts/${postId}/comments`),
  createComment: (postId, content) =>
    apiRequest(`/posts/${postId}/comments`, { method: 'POST', body: { content }, auth: true }),
  updateComment: (commentId, content) =>
    apiRequest(`/comments/${commentId}`, { method: 'PUT', body: { content }, auth: true }),
  deleteComment: (commentId) => apiRequest(`/comments/${commentId}`, { method: 'DELETE', auth: true }),
};
