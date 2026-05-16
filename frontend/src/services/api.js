import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error.response?.data || error);
  }
);

// Violations API
export const violationsAPI = {
  getAll: (params = {}) => api.get('/violations', { params }),
  getById: (id) => api.get(`/violations/${id}`),
  getStats: () => api.get('/violations/stats'),
  create: (data) => api.post('/violations', data),
  update: (id, data) => api.put(`/violations/${id}`, data),
  delete: (id) => api.delete(`/violations/${id}`),
  recalculateRisk: (id) => api.get(`/violations/${id}/recalculate-risk`),
};

// Enforcement API
export const enforcementAPI = {
  getAll: (params = {}) => api.get('/enforcement', { params }),
  getById: (id) => api.get(`/enforcement/${id}`),
  getStats: () => api.get('/enforcement/stats'),
  searchByCategory: (category, params = {}) => api.get(`/enforcement/search/${category}`, { params }),
  create: (data) => api.post('/enforcement', data),
};

export default api;

// Made with Bob
