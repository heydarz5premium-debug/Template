import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// تایپ توسعه‌یافته برای پشتیبانی از فلگ سفارشی
type CustomConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  _skipAuthRefresh?: boolean;
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============ مدیریت صف درخواست‌ها هنگام رفرش ============
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

// ============ Response Interceptor ============
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomConfig;
    const status = error.response?.status;

    const isAuthMutationEndpoint = /\/auth\/(login|register|refresh|logout)\b/.test(
      originalRequest.url || ''
    );

    const shouldAttemptRefresh =
      status === 401 &&
      !originalRequest._retry &&
      !originalRequest._skipAuthRefresh && // ⭐ فلگ جدید
      !isAuthMutationEndpoint;

    if (shouldAttemptRefresh) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => api(originalRequest));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await api.post('/auth/refresh');
        processQueue(null);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        if (window.location.pathname !== '/') {
          window.location.href = '/';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (status === 403) {
      console.error('دسترسی غیرمجاز:', error.response?.data);
    }

    return Promise.reject(error);
  }
);

export default api;