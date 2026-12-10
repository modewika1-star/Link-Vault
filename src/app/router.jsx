import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { LANDING_ROUTE, ROUTES } from './routes.js'
import AuthLayout from '../layouts/AuthLayout.jsx'
import ProtectedRoute from '../layouts/ProtectedRoute.jsx'
import HomePage from '../pages/HomePage.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import RegisterPage from '../pages/auth/RegisterPage.jsx'
import ForgetPasswordPage from '../pages/auth/ForgetPasswordPage.jsx'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage.jsx'
import OTPVerificationPage from '../pages/auth/OTPVerificationPage.jsx'
import LogoutPage from '../pages/LogoutPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.LOGIN} element={<LoginPage />} />
          <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgetPasswordPage />} />
          <Route path={ROUTES.VERIFY_OTP} element={<OTPVerificationPage />} />
          <Route path={ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
        </Route>
        <Route path={ROUTES.HOME} element={<Navigate to={LANDING_ROUTE} replace />} />
        <Route
          path={ROUTES.APP}
          element={(
            <ProtectedRoute>
              <HomePage />
            </ProtectedRoute>
          )}
        />
        <Route path={ROUTES.LOGOUT} element={<LogoutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
