import assert from 'node:assert/strict'
import test from 'node:test'
import useAuthStore from '../src/features/auth/store/useAuthStore.js'

class MemoryStorage {
  constructor() { this.values = new Map() }
  getItem(key) { return this.values.get(key) ?? null }
  setItem(key, value) { this.values.set(key, String(value)) }
  removeItem(key) { this.values.delete(key) }
}

test('auth session respects Remember me and logout clears saved credentials', () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const localStorage = new MemoryStorage()
  const sessionStorage = new MemoryStorage()
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage, sessionStorage } })
  try {
    useAuthStore.getState().clearSession()
    useAuthStore.getState().setSession({ accessToken: 'session-token', user: { id: 'user-1', name: 'Test User', email: 'test@example.com' } })
    assert.equal(sessionStorage.getItem('link-vault:access-token'), 'session-token')
    assert.equal(localStorage.getItem('link-vault:access-token'), null)
    assert.equal(useAuthStore.getState().user.fullName, 'Test User')

    useAuthStore.getState().setSession({ accessToken: 'remembered-token', user: { _id: 'user-2', name: 'Remembered User', email: 'remembered@example.com' }, rememberMe: true })
    assert.equal(localStorage.getItem('link-vault:access-token'), 'remembered-token')
    assert.equal(sessionStorage.getItem('link-vault:access-token'), null)
    assert.equal(JSON.parse(localStorage.getItem('link-vault:user')).id, 'user-2')

    useAuthStore.getState().clearSession()
    assert.equal(localStorage.getItem('link-vault:access-token'), null)
    assert.equal(sessionStorage.getItem('link-vault:access-token'), null)
    assert.equal(useAuthStore.getState().accessToken, null)
    assert.equal(useAuthStore.getState().user, null)
  } finally {
    useAuthStore.setState({ accessToken: null, user: null })
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else delete globalThis.window
  }
})
