import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  'https://jobconnect-12.onrender.com/api'
).replace(/\/+$/, '');

const ACCESS_TOKEN_KEY = 'jobconnect_access_token';
const REFRESH_TOKEN_KEY = 'jobconnect_refresh_token';
const USER_KEY = 'jobconnect_user';

// Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

// Attach access token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);

  if (token && !config.skipAuth) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Clear session
export function clearSession() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

// Refresh token
let refreshPromise = null;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/token/refresh/')
    ) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

        if (!refreshToken) {
          throw new Error('Please login again.');
        }

        if (!refreshPromise) {
          refreshPromise = axios.post(
            `${API_BASE_URL}/accounts/token/refresh/`,
            { refresh: refreshToken },
            { timeout: 60000 }
          );
        }

        const response = await refreshPromise;
        const newAccessToken = response.data.access;

        localStorage.setItem(
          ACCESS_TOKEN_KEY,
          newAccessToken
        );

        if (response.data.refresh) {
          localStorage.setItem(
            REFRESH_TOKEN_KEY,
            response.data.refresh
          );
        }

        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        clearSession();

        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }

        return Promise.reject(refreshError);
      } finally {
        refreshPromise = null;
      }
    }

    return Promise.reject(error);
  }
);

// User session
export function getStoredUser() {
  try {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
}

export function hasSession() {
  return Boolean(localStorage.getItem(ACCESS_TOKEN_KEY));
}

// Register
export async function registerUser(details) {
  const { data } = await api.post(
    '/accounts/register/',
    details
  );

  return data;
}

// Login
export async function loginUser(credentials) {
  const { data } = await api.post('/accounts/login/', {
    username: credentials.email,
    email: credentials.email,
    password: credentials.password,
  });

  if (!data.access) {
    throw new Error(
      'Login API did not return an access token.'
    );
  }

  const user = data.user || {
    username: credentials.email,
    email: credentials.email,
  };

  localStorage.setItem(ACCESS_TOKEN_KEY, data.access);

  if (data.refresh) {
    localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh);
  }

  localStorage.setItem(USER_KEY, JSON.stringify(user));

  return user;
}

// Jobs
export async function getJobs(params = {}) {
  const { data } = await api.get('/jobs/', { params });
  return data;
}

export async function getJobById(jobId) {
  const { data } = await api.get(`/jobs/${jobId}/`);
  return data;
}

// Applications
export async function applyForJob(jobId) {
  const { data } = await api.post('/applications/', {
    job_id: jobId,
  });

  return data;
}

// Applicant's applications
export async function getMyApplications() {
  const { data } = await api.get('/applications/');
  return data;
}

// Admin applications
export async function getApplications() {
  const { data } = await api.get('/applications/');
  return data;
}

// User profile
export async function getProfile() {
  const { data } = await api.get('/accounts/profile/');
  return data;
}

export async function updateProfile(profile) {
  const { data } = await api.patch(
    '/accounts/profile/',
    profile
  );

  return data;
}

// List helper
export function getListItems(payload) {
  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.results)) {
    return payload.results;
  }

  throw new Error(
    'API response did not contain a list of results.'
  );
}

// Error helper
export function getApiError(error) {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Cannot connect to JobConnect API. Check your internet connection or backend server.';
    }

    const status = error.response.status;
    const data = error.response.data;

    if (status >= 500) {
      return 'Server error. JobConnect backend is temporarily unavailable. Please try again later.';
    }

    if (typeof data === 'string') {
      return `Request failed (${status}).`;
    }

    if (typeof data?.detail === 'string') {
      return data.detail;
    }

    if (typeof data?.message === 'string') {
      return data.message;
    }

    const fieldErrors = Object.entries(data || {})
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(' ')
          : String(messages);

        return `${field}: ${message}`;
      })
      .join(' ');

    return fieldErrors || `Request failed (${status}).`;
  }

  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';
}

// Notifications
export async function getNotifications() {
  const { data } = await api.get('/notifications/');
  return data;
}

export async function markNotificationRead(id) {
  const { data } = await api.post(
    `/notifications/${id}/mark_read/`
  );

  return data;
}

// Update application
export async function updateApplication(id, payload) {
  const { data } = await api.patch(
    `/applications/${id}/`,
    payload
  );

  return data;
}

export default api;
