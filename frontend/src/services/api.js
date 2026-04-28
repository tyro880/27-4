import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile')
}

export const entryApi = {
  create: (data) => api.post('/entries', data),
  getMyList: (params) => api.get('/entries/my', { params }),
  getById: (id) => api.get(`/entries/${id}`),
  update: (id, data) => api.put(`/entries/${id}`, data),
  delete: (id) => api.delete(`/entries/${id}`)
}

export const adminApi = {
  getEntries: (params) => api.get('/admin', { params }),
  review: (id, data) => api.post(`/admin/${id}/review`, data),
  setFeatured: (id, isFeatured) => api.post(`/admin/${id}/feature`, { is_featured: isFeatured })
}

export const commentsApi = {
  getByEntry: (entryId) => api.get(`/comments/entry/${entryId}`),
  submit: (entryId, data) => api.post(`/comments/entry/${entryId}`, data),
  getAll: (params) => api.get('/comments', { params }),
  delete: (id) => api.delete(`/comments/${id}`)
}

export const statsApi = {
  getDashboard: () => api.get('/stats/dashboard'),
  getPublic: () => api.get('/stats/public')
}

export default api
