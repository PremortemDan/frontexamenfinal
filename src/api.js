import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL
})

// Interceptor para agregar el token a cada petición
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

export default {
  // Autenticación
  async register(username, email, password) {
    const response = await api.post('/auth/register', { username, email, password })
    return response.data
  },

  async login(username, password) {
    const formData = new FormData()
    formData.append('username', username)
    formData.append('password', password)
    
    const response = await api.post('/auth/token', formData)
    return response.data
  },

  async getUserInfo() {
    const response = await api.get('/auth/me')
    return response.data
  },

  // Vehículos
  async getVehiculos(tipo = null) {
    const params = tipo ? { tipo } : {}
    const response = await api.get('/vehiculos', { params })
    return response.data
  },

  async getVehiculo(id) {
    const response = await api.get(`/vehiculos/${id}`)
    return response.data
  },

  async createVehiculo(vehiculo) {
    const response = await api.post('/vehiculos', vehiculo)
    return response.data
  },

  async updateVehiculo(id, vehiculo) {
    const response = await api.put(`/vehiculos/${id}`, vehiculo)
    return response.data
  },

  async deleteVehiculo(id) {
    const response = await api.delete(`/vehiculos/${id}`)
    return response.data
  },

  async getPromedioKm() {
    const response = await api.get('/vehiculos/promedio-km')
    return response.data
  }
}
