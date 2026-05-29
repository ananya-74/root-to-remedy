import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add Interceptor for JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (formData: URLSearchParams) => api.post('/token', formData),
  signup: (userData: any) => api.post('/signup', userData),
  getMe: () => api.get('/me'),
  upload: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
};

export const batchAPI = {
  create: (data: any) => api.post('/batches', data),
  list: () => api.get('/batches'),
  get: (id: number) => api.get(`/batches/${id}`),
  updateTesting: (id: number, data: any) => api.post(`/batches/${id}/testing`, data),
  updateProcessing: (id: number, data: any) => api.post(`/batches/${id}/processing`, data),
  updateShipping: (id: number, data: any) => api.post(`/batches/${id}/shipping`, data),
  getStats: () => api.get('/admin/stats'),
  getPendingUsers: () => api.get('/admin/users/pending'),
  verifyUser: (id: number) => api.post(`/admin/users/${id}/verify`),
  getAnomalies: () => api.get('/admin/anomalies'),
};

export const trackingAPI = {
  track: (batchNumber: string) => api.get(`/track/${batchNumber}`),
  flagBatch: (id: number, message: string) => api.post(`/batches/${id}/flag`, { message }),
  getBlockchainRecords: () => api.get('/blockchain/records'),
  getAnalyticsData: () => api.get('/analytics/data'),
};

export default api;
