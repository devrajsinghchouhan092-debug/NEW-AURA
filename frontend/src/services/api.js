import axios from 'axios';

const API_URL =
  import.meta.env.VITE_API_URL ?? (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');
export const MEDIA_BASE_URL =
  import.meta.env.VITE_MEDIA_BASE_URL ?? (import.meta.env.PROD ? '' : 'http://localhost:5000');

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('newaura_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (localStorage.getItem('newaura_token')) {
        localStorage.removeItem('newaura_token');
        localStorage.removeItem('newaura_user');
        if (currentPath.startsWith('/account') || currentPath.startsWith('/checkout')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export function resolveMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/uploads/')) {
    return `${MEDIA_BASE_URL}${url}`;
  }
  return url;
}

export default api;
