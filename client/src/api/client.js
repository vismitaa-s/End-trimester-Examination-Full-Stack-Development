import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler = null;

/**
 * Register a callback invoked when the server responds with 401 Unauthorized.
 */
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

/**
 * Derive the deployed static feedback URL from VITE_API_URL.
 */
export function getFeedbackPageUrl() {
  const base = (API_BASE_URL || '').replace(/\/api\/?$/, '');
  return base ? `${base}/feedback` : '/feedback';
}

// Attach JWT bearer token to outgoing requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('threadly_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Retry failed GET requests once after 3 seconds (handles Render cold starts), and log out on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const status = error.response?.status;

    if (status === 401 && unauthorizedHandler) {
      unauthorizedHandler();
      return Promise.reject(error);
    }

    const isGetRequest = config?.method?.toLowerCase() === 'get';
    const isTransientFailure = !status || status >= 500;

    if (config && isGetRequest && isTransientFailure && !config._retried) {
      config._retried = true;
      await new Promise((resolve) => setTimeout(resolve, 3000));
      return apiClient(config);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
