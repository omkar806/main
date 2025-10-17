import axios from 'axios';
import { useAuthStore } from '../store/authStore';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 15_000,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  r => r,
  async (error) => {
    const { refreshToken, setTokens, logout } = useAuthStore.getState();
    if (error.response?.status === 401 && refreshToken) {
      try {
        // relative path so /v1/api prefix is kept
        const resp = await api.post('token/refresh', { refresh_token: refreshToken });
        setTokens(resp.data.access_token, resp.data.refresh_token, resp.data.exp);
        error.config.headers.Authorization = `Bearer ${resp.data.access_token}`;
        return api.request(error.config);
      } catch (e) {
        logout();
      }
    }
    return Promise.reject(error);
  }
);
