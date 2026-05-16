import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api' });

API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

API.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register:       d => API.post('/auth/register', d),
  login:          d => API.post('/auth/login', d),
  me:             ()  => API.get('/auth/me'),
  updatePassword: d => API.put('/auth/password', d),
};

export const adminAPI = {
  dashboard:   ()  => API.get('/admin/dashboard'),
  getUsers:    p  => API.get('/admin/users', { params: p }),
  getUserById: id => API.get(`/admin/users/${id}`),
  createUser:  d  => API.post('/admin/users', d),
  getStores:   p  => API.get('/admin/stores', { params: p }),
  createStore: d  => API.post('/admin/stores', d),
};

export const storeAPI = {
  getStores:    p          => API.get('/stores', { params: p }),
  submitRating: (id, data) => API.post(`/stores/${id}/rating`, data),
};

export const ownerAPI = {
  dashboard: () => API.get('/stores/owner/dashboard'),
};

export default API;
