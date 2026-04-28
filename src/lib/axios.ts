import axios from 'axios'

// Paths passed to this client must be absolute from the site root (e.g. `/api/v1/...`).
// Do not set baseURL to `/api/v1` here: axios would merge `/api/v1` + `/api/v1/foo`
// into `/api/v1/api/v1/foo` and every API call would 404.
export const api = axios.create({
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers = config.headers ?? {}
      config.headers['Authorization'] = `Bearer ${token}`
    }
  }
  return config
})

// On 401, clear token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
      window.location.replace('/login')
    }
    return Promise.reject(error)
  },
)
