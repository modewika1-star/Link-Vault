import { useFormik } from 'formik'
import { FiArrowLeft, FiArrowRight, FiMail, FiSend } from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../app/routes.js'
import { savePendingEmail } from '../../features/auth/utils/pendingAuthEmail.js'
import { AuthButton, AuthField, AuthFormMessage, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'
import { forgotPassword, getApiErrorMessage } from '../../services/authService.js'
import { forgotPasswordSchema } from '../../features/auth/validation/authSchemas.js'

const PENDING_EMAIL_KEY = 'link-vault:pending-reset-email'

export default function ForgetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const formik = useFormik({
    initialValues: { email: location.state?.email || '' },
    validationSchema: forgotPasswordSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus(null)
      const email = values.email.trim().toLowerCase()
      try {
        const response = await forgotPassword(email)
        savePendingEmail(PENDING_EMAIL_KEY, email)
        navigate(ROUTES.RESET_PASSWORD, {
          state: {
            email,
            message: response.message || 'Check your inbox for a password reset code.',
          },
        })
      } catch (error) {
        setStatus({
          type: 'error',
          message: getApiErrorMessage(error, 'We could not start password recovery. Please try again.'),
        })
      }
    },
  })

  return (
    <AuthPageFrame
      eyebrow="ACCOUNT RECOVERY"
      title="Forgot your password?"
      description="Enter the email address linked to your account. We will send a 4-digit password reset code."
      footer={<Link to={ROUTES.LOGIN} state={{ email: formik.values.email }}><FiArrowLeft /> Back to sign in</Link>}
    >
      <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
        <AuthFormMessage message={formik.status?.message} type={formik.status?.type} />
        <AuthField formik={formik} name="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" inputMode="email" icon={FiMail} />
        <AuthButton icon={FiSend} isLoading={formik.isSubmitting}>Continue <FiArrowRight /></AuthButton>
      </form>
    </AuthPageFrame>
  )
}
