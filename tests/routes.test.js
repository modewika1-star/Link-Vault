import assert from 'node:assert/strict'
import test from 'node:test'
import { AUTH_ROUTE_PATHS, LANDING_ROUTE, ROUTES } from '../src/app/routes.js'

test('all authentication routes are unique and explicitly defined', () => {
  assert.equal(AUTH_ROUTE_PATHS.length, 5)
  assert.equal(new Set(AUTH_ROUTE_PATHS).size, AUTH_ROUTE_PATHS.length)
  assert.deepEqual(AUTH_ROUTE_PATHS, [
    ROUTES.LOGIN,
    ROUTES.REGISTER,
    ROUTES.FORGOT_PASSWORD,
    ROUTES.VERIFY_OTP,
    ROUTES.RESET_PASSWORD,
  ])
})

test('the root landing destination is the workspace', () => {
  assert.equal(ROUTES.HOME, '/')
  assert.equal(LANDING_ROUTE, ROUTES.APP)
  assert.equal(LANDING_ROUTE, '/app')
})

test('workspace and logout destinations are defined', () => {
  assert.equal(ROUTES.APP, '/app')
  assert.equal(ROUTES.LOGOUT, '/logout')
})
