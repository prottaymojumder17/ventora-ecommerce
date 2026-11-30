import axios from 'axios';

const rawBaseUrl = process.env.NEXT_PUBLIC_API_URL || '/api';

const baseURL = rawBaseUrl.replace(/\/+$/, '');

const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 50000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Automatically attach JWT token
api.interceptors.request.use(
  config => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token');

      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  error => Promise.reject(error)
);

// Handle API responses and temporary server errors
api.interceptors.response.use(
  response => response,

  async error => {
    const config = error.config;

    const status = error.response?.status;

    const shouldRetry =
      config &&
      !config._retry &&
      (status === 502 ||
        status === 503 ||
        status === 504 ||
        error.code === 'ECONNABORTED');

    if (shouldRetry) {
      config._retry = true;

      await new Promise(resolve => setTimeout(resolve, 3500));

      return api(config);
    }

    return Promise.reject(error);
  }
);

export default api;
