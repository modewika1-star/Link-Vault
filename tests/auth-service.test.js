import assert from 'node:assert/strict'
import test from 'node:test'
import api from '../src/lib/axios.js'
import { signup, verifyOtp, resendOtp, login, forgotPassword, resetPassword, getProfile, getApiErrorMessage } from '../src/services/authService.js'

test('authentication service calls the documented endpoints with normalized payloads', async () => {
  const post = api.post
  const get = api.get
  const calls = []
  api.post = async (path, payload) => { calls.push(['POST', path, payload]); return { data: { message: 'ok' } } }
  api.get = async (path) => { calls.push(['GET', path]); return { data: { email: 'user@example.com' } } }
  try {
    await signup({ fullName: ' User Name ', email: ' USER@Example.com ', password: 'StrongPass1!', confirmPassword: 'StrongPass1!' })
    await verifyOtp({ email: ' USER@Example.com ', otp: '0123' })
    await resendOtp(' USER@Example.com ')
    await login({ email: ' USER@Example.com ', password: 'StrongPass1!' })
    await forgotPassword(' USER@Example.com ')
    await resetPassword({ email: ' USER@Example.com ', otp: '9876', newPassword: 'NewStrong1!', confirmNewPassword: 'NewStrong1!' })
    await getProfile()
    assert.deepEqual(calls.map(([method, path]) => [method, path]), [
      ['POST', '/auth/signup'], ['POST', '/auth/verify-otp'], ['POST', '/auth/resend-otp'],
      ['POST', '/auth/login'], ['POST', '/auth/forgot-password'], ['POST', '/auth/reset-password'], ['GET', '/auth/profile'],
    ])
    assert.deepEqual(calls[0][2], { name: 'User Name', email: 'user@example.com', password: 'StrongPass1!', confirmPassword: 'StrongPass1!' })
    assert.deepEqual(calls[1][2], { email: 'user@example.com', otp: '0123' })
    assert.equal(calls[5][2].confirmNewPassword, 'NewStrong1!')
  } finally { api.post = post; api.get = get }
})

test('API errors are converted to readable messages', () => {
  assert.equal(getApiErrorMessage({ response: { data: { message: 'Too many requests.' } } }), 'Too many requests.')
  assert.equal(getApiErrorMessage({ response: { data: { message: ['Invalid email.', 'Weak password.'] } } }), 'Invalid email. Weak password.')
  assert.equal(getApiErrorMessage({ message: 'Network unavailable.' }), 'Network unavailable.')
})
