import { create } from 'zustand'
import useLinksStore from '../../links/store/useLinksStore.js'

const TOKEN_KEY = 'link-vault:access-token'
const USER_KEY = 'link-vault:user'

const normalizeUser = (user) => {
  if (!user || typeof user !== 'object') return null
  return {
    ...user,
    id: user.id || user._id || null,
    fullName: user.fullName || user.name || '',
    email: String(user.email || '').trim().toLowerCase(),
  }
}
const scopeFor = (user) => user?.id || user?._id || user?.email || 'guest'
const getStorage = (type) => {
  try { return typeof window === 'undefined' ? null : window[type] } catch { return null }
}
const getItem = (storage, key) => { try { return storage?.getItem(key) || null } catch { return null } }
const removeItem = (storage, key) => { try { storage?.removeItem(key) } catch { /* Remove each credential independently. */ } }
const setItem = (storage, key, value) => { try { storage?.setItem(key, value); return true } catch { return false } }

const restore = () => {
  if (typeof window === 'undefined') return { accessToken: null, user: null, isAuthenticated: false, isInitializing: false }
  const sessionToken = getItem(getStorage('sessionStorage'), TOKEN_KEY)
  const accessToken = sessionToken || getItem(getStorage('localStorage'), TOKEN_KEY)
  const storage = sessionToken ? getStorage('sessionStorage') : getStorage('localStorage')
  const rawUser = getItem(storage, USER_KEY)
  let user = null
  try { user = rawUser ? normalizeUser(JSON.parse(rawUser)) : null } catch { user = null }
  return { accessToken, user, isAuthenticated: Boolean(accessToken), isInitializing: Boolean(accessToken) }
}
const activeStorage = () => {
  if (typeof window === 'undefined') return null
  return getItem(getStorage('sessionStorage'), TOKEN_KEY) ? getStorage('sessionStorage') : getStorage('localStorage')
}

const useAuthStore = create((set, get) => ({
  ...restore(),
  setSession: ({ accessToken, user, rememberMe = false }) => {
    const token = String(accessToken || '').trim()
    if (!token) throw new Error('The server did not return an access token.')
    const normalizedUser = normalizeUser(user)
    useLinksStore.getState().switchAccount(scopeFor(normalizedUser))
    if (typeof window !== 'undefined') {
      removeItem(getStorage('localStorage'), TOKEN_KEY)
      removeItem(getStorage('localStorage'), USER_KEY)
      removeItem(getStorage('sessionStorage'), TOKEN_KEY)
      removeItem(getStorage('sessionStorage'), USER_KEY)
      const storage = rememberMe ? getStorage('localStorage') : getStorage('sessionStorage')
      setItem(storage, TOKEN_KEY, token)
      setItem(storage, USER_KEY, JSON.stringify(normalizedUser))
      removeItem(getStorage('localStorage'), 'link-vault:demo-session')
    }
    set({ accessToken: token, user: normalizedUser, isAuthenticated: true, isInitializing: false })
  },
  login: (session) => get().setSession(session),
  setToken: (accessToken) => {
    const token = accessToken ? String(accessToken).trim() : null
    if (typeof window !== 'undefined') {
      if (token) setItem(activeStorage(), TOKEN_KEY, token)
      else {
        removeItem(getStorage('localStorage'), TOKEN_KEY)
        removeItem(getStorage('sessionStorage'), TOKEN_KEY)
      }
    }
    set({ accessToken: token, isAuthenticated: Boolean(token), isInitializing: false })
  },
  setUser: (user) => {
    const normalized = normalizeUser(user)
    if (scopeFor(get().user) !== scopeFor(normalized)) useLinksStore.getState().switchAccount(scopeFor(normalized))
    const storage = activeStorage()
    if (storage) setItem(storage, USER_KEY, JSON.stringify(normalized))
    set({ user: normalized })
  },
  setInitializing: (isInitializing) => set({ isInitializing: Boolean(isInitializing) }),
  clearSession: () => {
    useLinksStore.getState().switchAccount('guest')
    if (typeof window !== 'undefined') {
      removeItem(getStorage('localStorage'), TOKEN_KEY)
      removeItem(getStorage('localStorage'), USER_KEY)
      removeItem(getStorage('sessionStorage'), TOKEN_KEY)
      removeItem(getStorage('sessionStorage'), USER_KEY)
      removeItem(getStorage('localStorage'), 'link-vault:demo-session')
      removeItem(getStorage('sessionStorage'), 'link-vault:pending-verification-email')
      removeItem(getStorage('sessionStorage'), 'link-vault:pending-reset-email')
    }
    set({ accessToken: null, user: null, isAuthenticated: false, isInitializing: false })
  },
  logout: () => get().clearSession(),
}))

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== TOKEN_KEY && event.key !== USER_KEY && event.key !== null) return
    const session = restore()
    if (!session.accessToken) {
      useAuthStore.getState().clearSession()
      return
    }
    useLinksStore.getState().switchAccount(scopeFor(session.user))
    useAuthStore.setState({ ...session, isAuthenticated: true, isInitializing: false })
  })
}

export default useAuthStore
