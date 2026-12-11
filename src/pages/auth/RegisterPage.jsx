import { useFormik } from 'formik'
import { FiArrowRight, FiHome, FiLock, FiMail, FiUser, FiUserPlus } from 'react-icons/fi'
import { Link, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../app/routes.js'
import { savePendingEmail } from '../../features/auth/utils/pendingAuthEmail.js'
import { AuthButton, AuthField, AuthFormMessage, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'
import { getApiErrorMessage, signup } from '../../services/authService.js'
import { signupSchema } from '../../features/auth/validation/authSchemas.js'

const PENDING_EMAIL_KEY = 'link-vault:pending-verification-email'

export default function RegisterPage() {
  const navigate = useNavigate()
  const formik = useFormik({
    initialValues: { fullName: '', email: '', password: '', confirmPassword: '' },
    validationSchema: signupSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus(null)
      const email = values.email.trim().toLowerCase()
      try {
        const response = await signup({ ...values, email })
        savePendingEmail(PENDING_EMAIL_KEY, email)
        navigate(ROUTES.VERIFY_OTP, {
          state: {
            email,
            message: response.message || 'Your account was created. Enter the 4-digit code sent to your email.',
          },
        })
      } catch (error) {
        setStatus({
          type: 'error',
          message: getApiErrorMessage(error, 'We could not create your account. Please try again.'),
        })
      }
    },
  })

  return (
    <AuthPageFrame
      eyebrow="START YOUR LINK LIBRARY"
      title="Create your account"
      description="Set up your personal space and keep the useful things you find close at hand."
      footer={<>Already have an account? <Link to={ROUTES.LOGIN}>Sign in <FiArrowRight /></Link></>}
      afterFooter={<Link className="auth-home-button" to={ROUTES.HOME}><FiHome aria-hidden="true" /><span>Back to Home</span></Link>}
    >
      <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
        <AuthFormMessage message={formik.status?.message} type={formik.status?.type} />
        <AuthField formik={formik} name="fullName" label="Full name" placeholder="Your name" autoComplete="name" icon={FiUser} />
        <AuthField formik={formik} name="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" inputMode="email" icon={FiMail} />
        <AuthField formik={formik} name="password" label="Password" type="password" placeholder="Create a password" autoComplete="new-password" icon={FiLock} />
        <AuthField formik={formik} name="confirmPassword" label="Confirm password" type="password" placeholder="Enter your password again" autoComplete="new-password" icon={FiLock} />
        <AuthButton icon={FiUserPlus} isLoading={formik.isSubmitting}>Create account</AuthButton>
      </form>
    </AuthPageFrame>
  )
}
