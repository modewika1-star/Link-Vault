export function readPendingEmail(key) {
  try { return window.sessionStorage.getItem(key) || '' } catch { return '' }
}
export function savePendingEmail(key, email) {
  try { window.sessionStorage.setItem(key, String(email || '')) } catch { /* Route state remains available. */ }
}
export function clearPendingEmail(key) {
  try { window.sessionStorage.removeItem(key) } catch { /* Optional transient state. */ }
}
