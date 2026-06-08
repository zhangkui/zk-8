import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

export const categoriesAPI = {
  list: () => api.get('/categories'),
  tree: () => api.get('/categories/tree'),
  get: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: (id) => api.delete(`/categories/${id}`),
}

export const sourcesAPI = {
  list: (params) => api.get('/sources', { params }),
  get: (id) => api.get(`/sources/${id}`),
  create: (data) => api.post('/sources', data),
  update: (id, data) => api.put(`/sources/${id}`, data),
  remove: (id) => api.delete(`/sources/${id}`),
}

export const factorsAPI = {
  list: (params) => api.get('/factors', { params }),
  get: (id) => api.get(`/factors/${id}`),
  create: (data) => api.post('/factors', data),
  update: (id, data) => api.put(`/factors/${id}`, data),
  remove: (id) => api.delete(`/factors/${id}`),
}

export const emissionsAPI = {
  list: (params) => api.get('/emissions', { params }),
  summary: (params) => api.get('/emissions/summary', { params }),
  get: (id) => api.get(`/emissions/${id}`),
  calculate: (params) => api.post('/emissions/calculate', null, { params }),
  create: (data) => api.post('/emissions', data),
  update: (id, data) => api.put(`/emissions/${id}`, data),
  remove: (id) => api.delete(`/emissions/${id}`),
}

export const targetsAPI = {
  list: () => api.get('/targets'),
  get: (id) => api.get(`/targets/${id}`),
  progress: (id) => api.get(`/targets/${id}/progress`),
  create: (data) => api.post('/targets', data),
  update: (id, data) => api.put(`/targets/${id}`, data),
  remove: (id) => api.delete(`/targets/${id}`),
}

export default api
