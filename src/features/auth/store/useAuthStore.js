import { create } from 'zustand'

const ACCESS_TOKEN_KEY = 'link-vault:access-token'
const USER_KEY = 'link-vault:user'

const normalizeUser = (user) => {
  if (!user || typeof user !== 'object') return null
  return {
    ...user,
    id: user.id || user._id || null,
    fullName: user.fullName || user.name || 'LinkVault member',
    email: user.email || '',
  }
}

const readStoredSession = () => {
  if (typeof window === 'undefined') return { accessToken: null, user: null }

  try {
    const storage = window.sessionStorage.getItem(ACCESS_TOKEN_KEY)
      ? window.sessionStorage
      : window.localStorage
    const accessToken = storage.getItem(ACCESS_TOKEN_KEY)
    const rawUser = storage.getItem(USER_KEY)
    return {
      accessToken: accessToken || null,
      user: rawUser ? normalizeUser(JSON.parse(rawUser)) : null,
    }
  } catch {
    return { accessToken: null, user: null }
  }
}

const getActiveStorage = () => {
  if (typeof window === 'undefined') return null
  try {
    return window.sessionStorage.getItem(ACCESS_TOKEN_KEY)
      ? window.sessionStorage
      : window.localStorage
  } catch {
    return null
  }
}

const useAuthStore = create((set) => ({
  ...readStoredSession(),

  setSession: ({ accessToken, user, rememberMe = false }) => {
    const normalizedUser = normalizeUser(user)
    try {
      window.localStorage.removeItem(ACCESS_TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
      window.sessionStorage.removeItem(ACCESS_TOKEN_KEY)
      window.sessionStorage.removeItem(USER_KEY)
      const storage = rememberMe ? window.localStorage : window.sessionStorage
      storage.setItem(ACCESS_TOKEN_KEY, accessToken)
      storage.setItem(USER_KEY, JSON.stringify(normalizedUser))
    } catch {
      // Keep the signed-in state in memory if storage is unavailable.
    }
    set({ accessToken, user: normalizedUser })
  },

  setUser: (user) => {
    const normalizedUser = normalizeUser(user)
    const storage = getActiveStorage()
    try {
      if (storage) storage.setItem(USER_KEY, JSON.stringify(normalizedUser))
    } catch {
      // Keep the latest profile in memory.
    }
    set({ user: normalizedUser })
  },

  clearSession: () => {
    try {
      window.localStorage.removeItem(ACCESS_TOKEN_KEY)
      window.localStorage.removeItem(USER_KEY)
      window.sessionStorage.removeItem(ACCESS_TOKEN_KEY)
      window.sessionStorage.removeItem(USER_KEY)
      window.localStorage.removeItem('link-vault:demo-session')
    } catch {
      // In-memory state is always cleared below.
    }
    set({ accessToken: null, user: null })
  },
}))

export default useAuthStore
