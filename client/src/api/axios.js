import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'campusconnect_token';
export const USER_STORAGE_KEY = 'campusconnect_user';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Callback registered by AuthContext to clear state when a session expires
let onUnauthorizedCallback = null;

export const setOnUnauthorized = (callback) => {
  onUnauthorizedCallback = callback;
};

// Attach JWT Authorization header on every outgoing request if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid JWT tokens globally on protected endpoints
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/admin/login') ||
      requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt && onUnauthorizedCallback) {
      onUnauthorizedCallback();
    }

    return Promise.reject(error);
  }
);

export default api;
