import axios from 'axios'
import useAuthStore from '../features/auth/store/useAuthStore.js'

const API_BASE_URL = import.meta.env?.VITE_API_URL?.trim()
const PRIVATE_PATHS = new Set(['/auth/profile'])

const requestUrl = (config) => {
  const base = config.baseURL || API_BASE_URL
  if (!base || !config.url) return null
  try { return new URL(config.url, base) } catch { return null }
}
const isApplicationApi = (config) => {
  const url = requestUrl(config)
  const base = config.baseURL || API_BASE_URL
  if (!url || !base) return false
  try { return url.origin === new URL(base).origin } catch { return false }
}
const isPrivateRequest = (config) => {
  if (!isApplicationApi(config)) return false
  return PRIVATE_PATHS.has(requestUrl(config).pathname.replace(/\/+$/, '') || '/')
}

const api = axios.create({
  baseURL: API_BASE_URL || undefined,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  if (!API_BASE_URL && !config.baseURL) {
    return Promise.reject(new Error('VITE_API_URL is not configured. Add it to your local .env or deployment environment.'))
  }
  if (!isPrivateRequest(config)) return config
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = 'Bearer ' + token
  return config
})
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && isPrivateRequest(error.config || {})) {
      useAuthStore.getState().clearSession()
    }
    return Promise.reject(error)
  },
)

export default api
