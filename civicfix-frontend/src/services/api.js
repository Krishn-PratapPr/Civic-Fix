/**
 * API Service (src/services/api.js)
 * 
 * Centralized Axios instance configured with base backend URL,
 * automatic JWT Authorization header injection via request interceptor,
 * and 401 Unauthorized handling via response interceptor.
 */

import axios from 'axios';

// Utility to normalize backend base API URL for Vercel & local development
const getBaseUrl = () => {
  let envUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  // Trim whitespaces & trailing slashes
  envUrl = envUrl.trim().replace(/\/+$/, '');
  // Automatically append /api if missing
  if (!envUrl.endsWith('/api')) {
    envUrl += '/api';
  }
  return envUrl;
};

// Create configured Axios client instance
const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json'
  }
});


/**
 * Request Interceptor
 * Automatically retrieves JWT token from localStorage and injects it into
 * the `Authorization: Bearer <token>` header for all outgoing API requests.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('civicfix_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Catches 401 Unauthorized errors (e.g. expired token) and handles session cleanup.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear invalid credentials from storage
      localStorage.removeItem('civicfix_token');
      localStorage.removeItem('civicfix_user');
      
      // Redirect to login page if user is not already on login/register page
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/register') {
        window.location.href = '/login?session_expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
