import assert from 'node:assert/strict'
import test from 'node:test'
import api from '../src/lib/axios.js'
import { createAccountScopedStorage } from '../src/features/links/store/accountScopedStorage.js'
import {
  clearOtpResendState,
  readOtpResendState,
  saveOtpResendBlocked,
  saveOtpResendResponse,
} from '../src/features/auth/utils/otpResendState.js'
import useAuthStore from '../src/features/auth/store/useAuthStore.js'

class MemoryStorage {
  constructor() { this.values = new Map() }
  getItem(key) { return this.values.get(key) ?? null }
  setItem(key, value) { this.values.set(key, String(value)) }
  removeItem(key) { this.values.delete(key) }
}

test('moves legacy bookmarks into one account and isolates later accounts', () => {
  const storage = new MemoryStorage()
  const oldValue = JSON.stringify({
    state: {
      links: [{ id: 'kept-link', title: 'Private link' }],
      collections: [{ id: 'kept-collection', name: 'Private collection' }],
    },
    version: 6,
  })
  storage.setItem('link-vault:links', oldValue)

  const scoped = createAccountScopedStorage(() => storage, 'guest')
  assert.equal(scoped.getItem('link-vault:links'), null)

  scoped.setAccount('user-1')
  assert.equal(scoped.readPersistedState('link-vault:links').links[0].id, 'kept-link')
  assert.equal(storage.getItem('link-vault:links'), null)

  scoped.setItem('link-vault:links', JSON.stringify({ state: { links: [{ id: 'user-1-link' }] }, version: 6 }))
  scoped.setAccount('user-2')
  assert.equal(scoped.getItem('link-vault:links'), null)

  scoped.setAccount('user-1')
  assert.equal(scoped.readPersistedState('link-vault:links').links[0].id, 'user-1-link')
})

test('persists API-provided resend attempts and the 60-minute cooldown', () => {
  const storage = new MemoryStorage()
  const email = 'USER@example.com'
  const response = saveOtpResendResponse(email, { remainingAttempts: 4 }, storage, 1_000)
  assert.equal(response.remainingAttempts, 4)
  assert.equal(readOtpResendState(email, storage, 2_000).remainingAttempts, 4)

  const blocked = saveOtpResendResponse(email, { remainingAttempts: 0 }, storage, 3_000)
  assert.equal(blocked.blockedUntil, 3_000 + 60 * 60 * 1_000)
  assert.equal(readOtpResendState(email, storage, 4_000).remainingAttempts, 0)
  assert.equal(readOtpResendState(email, storage, blocked.blockedUntil + 1), null)
})

test('honors Retry-After when the API returns a 429 response', () => {
  const storage = new MemoryStorage()
  const state = saveOtpResendBlocked(
    'user@example.com',
    'Too many OTP resend attempts.',
    storage,
    10_000,
    '120',
  )
  assert.equal(state.blockedUntil, 10_000 + 120_000)
  assert.equal(readOtpResendState('USER@example.com', storage, 11_000).blockedUntil, state.blockedUntil)
  clearOtpResendState('user@example.com', storage)
  assert.equal(readOtpResendState('user@example.com', storage), null)
})

test('attaches a bearer token only to the private profile API request', async () => {
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const previousBaseURL = api.defaults.baseURL
  const previousAdapter = api.defaults.adapter
  const localStorage = new MemoryStorage()
  const sessionStorage = new MemoryStorage()
  const seen = []

  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: { localStorage, sessionStorage, addEventListener() {} },
  })
  api.defaults.baseURL = 'https://linkvault-opal-ten.vercel.app'
  api.defaults.adapter = async (config) => {
    seen.push(config)
    return { data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config }
  }
  useAuthStore.setState({ accessToken: 'test-private-token', isAuthenticated: true })

  try {
    await api.post('/auth/login', {})
    await api.get('/auth/profile')
    await api.get('https://api.microlink.io/', { params: { url: 'https://example.com' } })

    assert.equal(seen[0].headers.get('Authorization'), undefined)
    assert.equal(seen[1].headers.get('Authorization'), 'Bearer test-private-token')
    assert.equal(seen[2].headers.get('Authorization'), undefined)
  } finally {
    api.defaults.baseURL = previousBaseURL
    api.defaults.adapter = previousAdapter
    useAuthStore.setState({ accessToken: null, isAuthenticated: false })
    if (previousWindow) Object.defineProperty(globalThis, 'window', previousWindow)
    else delete globalThis.window
  }
})
