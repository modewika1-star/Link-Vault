import api from '../lib/axios.js'

const normalizeEmail = (email) => String(email || '').trim().toLowerCase()

export const signup = async ({ fullName, email, password, confirmPassword }) => {
  const { data } = await api.post('/auth/signup', {
    name: String(fullName || '').trim(),
    email: normalizeEmail(email),
    password,
    confirmPassword,
  })
  return data
}

export const verifyOtp = async ({ email, otp }) => {
  const { data } = await api.post('/auth/verify-otp', {
    email: normalizeEmail(email),
    otp: String(otp || ''),
  })
  return data
}

export const resendOtp = async (email) => {
  const { data } = await api.post('/auth/resend-otp', { email: normalizeEmail(email) })
  return data
}

export const login = async ({ email, password }) => {
  const { data } = await api.post('/auth/login', {
    email: normalizeEmail(email),
    password,
  })
  return data
}

export const forgotPassword = async (email) => {
  const { data } = await api.post('/auth/forgot-password', { email: normalizeEmail(email) })
  return data
}

export const resetPassword = async ({ email, otp, newPassword, confirmNewPassword }) => {
  const { data } = await api.post('/auth/reset-password', {
    email: normalizeEmail(email),
    otp: String(otp || ''),
    newPassword,
    confirmNewPassword,
  })
  return data
}

export const getProfile = async () => {
  const { data } = await api.get('/auth/profile')
  return data
}

export const getApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data
  const message = data?.message
  if (Array.isArray(message)) return message.filter(Boolean).join(' ')
  if (typeof message === 'string' && message.trim()) return message
  if (typeof data?.error === 'string' && data.error.trim()) return data.error
  if (error?.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
  if (error?.request && !error?.response) return 'Unable to reach LinkVault right now. Check your connection and try again.'
  if (typeof error?.message === 'string' && error.message.trim()) return error.message
  return fallback
}
