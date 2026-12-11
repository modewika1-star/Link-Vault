const PREFIX = 'link-vault:otp-resend:'
const HOUR = 60 * 60 * 1000
const normalize = (email) => String(email || '').trim().toLowerCase()
const keyFor = (email) => PREFIX + normalize(email)
const getStorage = () => {
  try { return window.localStorage } catch { return null }
}
const save = (email, state, storage) => {
  try { (storage || getStorage())?.setItem(keyFor(email), JSON.stringify(state)) } catch { /* Optional. */ }
  return state
}
export function readOtpResendState(email, storage = getStorage(), now = Date.now()) {
  try {
    const raw = storage?.getItem(keyFor(email))
    if (!raw) return null
    const value = JSON.parse(raw)
    if (value.blockedUntil && value.blockedUntil <= now) {
      storage.removeItem(keyFor(email))
      return null
    }
    return {
      remainingAttempts: Number.isInteger(value.remainingAttempts) ? value.remainingAttempts : null,
      blockedUntil: Number.isFinite(value.blockedUntil) ? value.blockedUntil : null,
    }
  } catch { return null }
}
export function saveOtpResendResponse(email, response, storage = getStorage(), now = Date.now()) {
  const remainingAttempts = Number.isInteger(response?.remainingAttempts)
    ? Math.max(0, Math.min(5, response.remainingAttempts))
    : null
  return save(email, { remainingAttempts, blockedUntil: remainingAttempts === 0 ? now + HOUR : null }, storage)
}
export function saveOtpResendBlocked(email, message, storage = getStorage(), now = Date.now(), retryAfter) {
  let delay = 0
  const seconds = Number(retryAfter)
  if (Number.isFinite(seconds) && seconds > 0) delay = seconds * 1000
  if (!delay && retryAfter) {
    const date = Date.parse(String(retryAfter))
    if (Number.isFinite(date)) delay = Math.max(0, date - now)
  }
  if (!delay) {
    const match = /(\d+)\s*minute/i.exec(String(message || ''))
    delay = (match ? Math.max(1, Number(match[1])) : 60) * 60 * 1000
  }
  return save(email, { remainingAttempts: 0, blockedUntil: now + delay }, storage)
}
export function clearOtpResendState(email, storage = getStorage()) {
  try { storage?.removeItem(keyFor(email)) } catch { /* Optional. */ }
}
