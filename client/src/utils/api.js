import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:6001', // change if your server uses a different host/port
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Add this response interceptor to handle expired tokens globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    if (status === 401) {
      const msg = data?.error || data?.message || '';
      // If token expired, clear token and redirect to login
      if (msg.toLowerCase().includes('token expired') || msg.toLowerCase().includes('tokenexpired')) {
        localStorage.removeItem('token');
        // optional: clear other auth state
        // Redirect to /auth (hard redirect to force full reload)
        window.location.href = '/auth';
      }
    }
    return Promise.reject(error);
  }
);

export default api;