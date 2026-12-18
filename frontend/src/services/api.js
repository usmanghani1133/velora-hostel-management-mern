const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

const TOKEN_KEY = 'velora_token';
const USER_KEY = 'velora_user';

export const saveAuthSession = (token, user) => {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
};

const getAuthToken = () => localStorage.getItem(TOKEN_KEY);

export const getAuthUser = () => {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const isTokenValid = () => {
  const token = getAuthToken();
  if (!token) return false;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return false;

    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      clearAuthSession();
      return false;
    }
    return true;
  } catch {
    clearAuthSession();
    return false;
  }
};

/**
 * Central fetch helper attaching Authorization header and handling API errors.
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Unable to connect to the server. Please check your internet connection and try again.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && endpoint !== '/auth/signin' && endpoint !== '/auth/signup') {
      clearAuthSession();
      if (window.location.pathname !== '/signin') {
        window.location.assign('/signin');
      }
    }

    const rawMessage = data?.message || '';
    const isTechnicalError =
      response.status >= 500 ||
      /bad auth|authentication failed|mongo|econnrefused|etimedout|topology/i.test(rawMessage);
    const friendlyMessage = isTechnicalError
      ? 'Service is temporarily unavailable. Please try again in a moment.'
      : rawMessage || `Request failed with status ${response.status}`;

    throw new Error(friendlyMessage);
  }

  return data;
};

// Authentication Endpoints
export const signupAdmin = (payload) =>
  apiRequest('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const signinAdmin = (payload) =>
  apiRequest('/auth/signin', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

// Dashboard Endpoint
export const getDashboardStats = () => apiRequest('/dashboard/stats');

// Student CRUD Endpoints
export const getStudents = (search = '') => {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return apiRequest(`/students${query}`);
};

export const createStudent = (payload) =>
  apiRequest('/students', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateStudent = (id, payload) =>
  apiRequest(`/students/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteStudent = (id) =>
  apiRequest(`/students/${id}`, {
    method: 'DELETE',
  });

// Room CRUD Endpoints
export const getRooms = () => apiRequest('/rooms');

export const createRoom = (payload) =>
  apiRequest('/rooms', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const updateRoom = (id, payload) =>
  apiRequest(`/rooms/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

export const deleteRoom = (id) =>
  apiRequest(`/rooms/${id}`, {
    method: 'DELETE',
  });

// Room Allocation Endpoints
export const getAllocations = (status = '') => {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return apiRequest(`/allocations${query}`);
};

export const createAllocation = (payload) =>
  apiRequest('/allocations', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const releaseAllocation = (id) =>
  apiRequest(`/allocations/${id}/release`, {
    method: 'PUT',
  });

export const deleteAllocation = (id) =>
  apiRequest(`/allocations/${id}`, {
    method: 'DELETE',
  });

// Shared UI Formatting Helpers
export const formatCurrency = (amount) => {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return 'PKR 0';
  return `PKR ${numeric.toLocaleString()}`;
};

export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const toDateInputValue = (dateValue) => {
  const date = dateValue ? new Date(dateValue) : new Date();
  if (Number.isNaN(date.getTime())) return new Date().toISOString().split('T')[0];
  return date.toISOString().split('T')[0];
};

export const getInitials = (fullName) => {
  if (!fullName || typeof fullName !== 'string') return 'VH';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};
