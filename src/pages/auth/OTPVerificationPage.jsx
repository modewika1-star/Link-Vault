import { useEffect, useState } from 'react'
import { useFormik } from 'formik'
import { FiArrowLeft, FiArrowRight, FiMail, FiShield } from 'react-icons/fi'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../app/routes.js'
import { clearPendingEmail, readPendingEmail } from '../../features/auth/utils/pendingAuthEmail.js'
import { AuthButton, AuthFormMessage, AuthOtpField, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'
import { getApiErrorMessage, resendOtp, verifyOtp } from '../../services/authService.js'
import { otpSchema } from '../../features/auth/validation/authSchemas.js'
import {
  clearOtpResendState,
  readOtpResendState,
  saveOtpResendBlocked,
  saveOtpResendResponse,
} from '../../features/auth/utils/otpResendState.js'

const PENDING_EMAIL_KEY = 'link-vault:pending-verification-email'

export default function OTPVerificationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email || readPendingEmail(PENDING_EMAIL_KEY)
  const [resendState, setResendState] = useState(() => readOtpResendState(email))
  const [resendLoading, setResendLoading] = useState(false)
  const [resendMessage, setResendMessage] = useState(null)
  const remainingAttempts = resendState?.remainingAttempts ?? null
  const resendBlocked = Boolean(resendState?.blockedUntil)

  useEffect(() => {
    if (!resendState?.blockedUntil) return undefined
    const timeout = window.setTimeout(() => {
      clearOtpResendState(email)
      setResendState(null)
      setResendMessage({ type: 'success', message: 'You can request a new verification code now.' })
    }, Math.max(0, resendState.blockedUntil - Date.now()))
    return () => window.clearTimeout(timeout)
  }, [email, resendState?.blockedUntil])

  const formik = useFormik({
    initialValues: { otp: '' },
    validationSchema: otpSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus(null)
      try {
        const response = await verifyOtp({ email, otp: values.otp })
        clearPendingEmail(PENDING_EMAIL_KEY)
        clearOtpResendState(email)
        navigate(ROUTES.LOGIN, {
          replace: true,
          state: {
            email,
            message: response.message || 'Your email has been verified. You can now sign in.',
          },
        })
      } catch (error) {
        setStatus({
          type: 'error',
          message: getApiErrorMessage(error, 'We could not verify that code. Check it and try again.'),
        })
      }
    },
  })

  const handleResend = async () => {
    if (resendLoading || resendBlocked || remainingAttempts === 0) return
    setResendLoading(true)
    setResendMessage(null)
    try {
      const response = await resendOtp(email)
      setResendState(saveOtpResendResponse(email, response))
      setResendMessage({
        type: 'success',
        message: response.message || 'A new verification code has been sent.',
      })
    } catch (error) {
      const message = getApiErrorMessage(error, 'We could not resend the code. Please try again.')
      if (error?.response?.status === 429) {
        const retryAfter = error.response.headers?.get?.('retry-after')
          || error.response.headers?.['retry-after']
        setResendState(saveOtpResendBlocked(email, message, undefined, Date.now(), retryAfter))
      }
      setResendMessage({ type: 'error', message })
    } finally {
      setResendLoading(false)
    }
  }

  if (!email) return <Navigate to={ROUTES.REGISTER} replace />

  return (
    <AuthPageFrame
      eyebrow="ONE MORE STEP"
      title="Verify your email"
      description="Enter the 4-digit code we sent to your email address."
      footer={<Link to={ROUTES.REGISTER}><FiArrowLeft /> Use another email address</Link>}
    >
      <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
        <AuthFormMessage message={location.state?.message} type="success" />
        <div className="auth-email-chip"><FiMail /><span>{email}</span></div>
        <AuthFormMessage message={formik.status?.message} type={formik.status?.type} />
        <AuthOtpField formik={formik} label="4-digit verification code" />
        <div className="auth-otp-meta">
          <span><FiShield /> {remainingAttempts === null
            ? 'Up to 5 resend attempts'
            : 'Remaining attempts: ' + remainingAttempts}</span>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendLoading || resendBlocked || remainingAttempts === 0}
            aria-busy={resendLoading}
          >
            {resendLoading ? 'Sending...' : 'Resend code'}
          </button>
        </div>
        <AuthFormMessage message={resendMessage?.message} type={resendMessage?.type} />
        {remainingAttempts === 0 ? (
          <p className="auth-form-note">You have used all 5 resend attempts. Further requests are blocked for 1 hour.</p>
        ) : null}
        <AuthButton icon={FiArrowRight} isLoading={formik.isSubmitting}>Verify email</AuthButton>
      </form>
    </AuthPageFrame>
  )
}
