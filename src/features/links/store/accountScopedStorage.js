const PREFIX = ':account:'
const normalizeScope = (value) => String(value || '').trim() || 'guest'
const browserStorage = () => {
  try { return typeof window === 'undefined' ? null : window.localStorage }
  catch { return null }
}
const readScope = () => {
  if (typeof window === 'undefined') return 'guest'
  for (const key of ['sessionStorage', 'localStorage']) {
    try {
      const raw = window[key]?.getItem('link-vault:user')
      if (!raw) continue
      const user = JSON.parse(raw)
      const identity = user?.id || user?._id || user?.email
      if (identity) return normalizeScope(identity)
    } catch { /* Continue to the other storage location. */ }
  }
  return 'guest'
}
export function createAccountScopedStorage(storageProvider = browserStorage, initialScope = readScope()) {
  let scope = normalizeScope(initialScope)
  const scopedKey = (name) => name + PREFIX + encodeURIComponent(scope)
  return {
    getAccount: () => scope,
    setAccount(value) {
      const next = normalizeScope(value)
      if (next === scope) return false
      scope = next
      return true
    },
    getItem(name) {
      const storage = storageProvider()
      if (!storage) return null
      try {
        const current = storage.getItem(scopedKey(name))
        if (current !== null) return current
        if (scope === 'guest') return null
        const legacy = storage.getItem(name)
        if (legacy === null) return null
        storage.setItem(scopedKey(name), legacy)
        storage.removeItem(name)
        return legacy
      } catch { return null }
    },
    setItem(name, value) {
      try { storageProvider()?.setItem(scopedKey(name), value) } catch { /* Optional storage. */ }
    },
    removeItem(name) {
      try { storageProvider()?.removeItem(scopedKey(name)) } catch { /* Optional storage. */ }
    },
    readPersistedState(name) {
      const raw = this.getItem(name)
      if (!raw) return null
      try {
        const parsed = JSON.parse(raw)
        return parsed?.state || null
      } catch { return null }
    },
  }
}
