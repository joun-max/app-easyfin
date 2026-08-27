import axios from 'axios';
import appConfig from '@/configs/config';
import LocalServices from '@/services/LocalServices';

const api = axios.create({
  baseURL: appConfig.api,
  withCredentials: true

  // timeout: 10000
});

// Flag to avoid infinite loops
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Token expired
    if (
      error.response?.status === 401 &&
      (error.response.data?.error?.code === 'AUTH_MISSING' ||
        error.response.data?.error?.code === 'JWT_ERROR' ||
        error.response.data?.error?.code === 'AUTH_FAILED') &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers['Authorization'] = `Bearer ${token}`;
            return axios(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newToken = error.response?.data?.data?.accessToken;

        if (newToken) {
          LocalServices.setService('token', newToken);

          api.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;

          processQueue(null, newToken);

          return api(originalRequest);
        } else {
          throw new Error('Access token missing');
        }
      } catch (err) {
        processQueue(err, null);
        redirectToLoginPage();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    // Token revoked
    if (
      error.response?.status === 401 &&
      (error.response?.data?.error?.code === 'SESSION_INVALID' ||
        error.response?.data?.error?.code === 'SESSION_COOKIE_MISSING')
    ) {
      redirectToLoginPage();
    }
    if (error.response?.status === 403 && error.response?.data?.error?.code === 'TOKEN_REVOKED') {
      redirectToLoginPage();
    }

    // Rate limit exceeded
    if (error.response?.status === 429) {
      return Promise.reject({
        status: 429,
        message: error.response?.data?.message || 'Too many requests. Please try again later.',
        retryAfter: error.response?.headers['retry-after']
      });
    }

    // Network errors
    if (!error.response) {
      return Promise.reject({
        status: 503,
        message: 'Network error or server not reachable'
      });
    }

    return Promise.reject(error);
  }
);

function redirectToLoginPage() {
  document.cookie = '_easyfin24AuthId=;expires=Thu, 01 jan 1990 00:00:00 GMT;path=/;';
  LocalServices.removeService('token');
  LocalServices.removeService('userData');
  window.location.href = '/signin';
}

export default api;
