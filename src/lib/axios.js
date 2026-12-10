import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env?.VITE_API_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  try {
    const token = window.sessionStorage.getItem('link-vault:access-token')
      || window.localStorage.getItem('link-vault:access-token')
    if (token) config.headers.Authorization = 'Bearer ' + token
  } catch {
    // Restricted browser storage should not prevent public API requests.
  }
  return config
})

export default api
