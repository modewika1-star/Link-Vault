export const ROUTES = Object.freeze({
  HOME: '/',
  REGISTER: '/register',
  LOGIN: '/login',
  FORGOT_PASSWORD: '/forgot-password',
  VERIFY_OTP: '/verify-otp',
  RESET_PASSWORD: '/reset-password',
  APP: '/app',
  LOGOUT: '/logout',
})

export const LANDING_ROUTE = ROUTES.REGISTER

export const AUTH_ROUTE_PATHS = Object.freeze([
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.VERIFY_OTP,
  ROUTES.RESET_PASSWORD,
])
