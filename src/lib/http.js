import axios from 'axios';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

http.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('zbeu_access_token');
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => {
    if (response.config?.responseType === 'blob') return response.data;
    return response.data?.data;
  },
  (error) => {
    const message =
      error.response?.data?.error?.message ||
      (error.code === 'ECONNABORTED' ? 'İstek zaman aşımına uğradı.' : 'Sunucuya ulaşılamadı. Lütfen tekrar deneyin.');
    const normalized = new Error(message);
    normalized.status = error.response?.status;
    normalized.code = error.response?.data?.error?.code;
    throw normalized;
  }
);

export function setTokens({ accessToken, refreshToken }) {
  window.localStorage.setItem('zbeu_access_token', accessToken);
  if (refreshToken) window.localStorage.setItem('zbeu_refresh_token', refreshToken);
}

export function clearTokens() {
  window.localStorage.removeItem('zbeu_access_token');
  window.localStorage.removeItem('zbeu_refresh_token');
}

export default http;
