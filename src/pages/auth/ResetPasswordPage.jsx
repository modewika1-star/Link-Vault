import { useFormik } from 'formik'
import { FiArrowLeft, FiCheckCircle, FiLock, FiMail } from 'react-icons/fi'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthButton, AuthField, AuthFormMessage, AuthOtpField, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'
import { ROUTES } from '../../app/routes.js'
import { clearPendingEmail, readPendingEmail } from '../../features/auth/utils/pendingAuthEmail.js'
import { getApiErrorMessage, resetPassword } from '../../services/authService.js'
import { resetPasswordSchema } from '../../features/auth/validation/authSchemas.js'

const PENDING_EMAIL_KEY = 'link-vault:pending-reset-email'

export default function ResetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email || readPendingEmail(PENDING_EMAIL_KEY)
  const formik = useFormik({
    initialValues: { otp: '', newPassword: '', confirmNewPassword: '' },
    validationSchema: resetPasswordSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus(null)
      try {
        const response = await resetPassword({ email, ...values })
        clearPendingEmail(PENDING_EMAIL_KEY)
        navigate(ROUTES.LOGIN, {
          replace: true,
          state: {
            email,
            message: response.message || 'Your password has been reset. You can now sign in.',
          },
        })
      } catch (error) {
        setStatus({
          type: 'error',
          message: getApiErrorMessage(error, 'We could not reset your password. Check the code and try again.'),
        })
      }
    },
  })

  if (!email) return <Navigate to={ROUTES.FORGOT_PASSWORD} replace />

  return (
    <AuthPageFrame
      eyebrow="CHOOSE A NEW PASSWORD"
      title="Reset your password"
      description="Enter the 4-digit reset code sent to your email, then choose a strong new password."
      footer={<Link to={ROUTES.LOGIN} state={{ email }}><FiArrowLeft /> Back to sign in</Link>}
    >
      <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
        <AuthFormMessage message={location.state?.message} type="success" />
        <div className="auth-email-chip"><FiMail /><span>{email}</span></div>
        <AuthFormMessage message={formik.status?.message} type={formik.status?.type} />
        <AuthOtpField formik={formik} label="4-digit reset code" />
        <AuthField formik={formik} name="newPassword" label="New password" type="password" placeholder="Enter a new password" autoComplete="new-password" icon={FiLock} />
        <AuthField formik={formik} name="confirmNewPassword" label="Confirm new password" type="password" placeholder="Enter your new password again" autoComplete="new-password" icon={FiLock} />
        <AuthButton icon={FiCheckCircle} isLoading={formik.isSubmitting}>Save new password</AuthButton>
      </form>
    </AuthPageFrame>
  )
}
