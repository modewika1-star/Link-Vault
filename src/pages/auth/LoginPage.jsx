import { useFormik } from 'formik'
import { FiArrowRight, FiHome, FiLock, FiLogIn, FiMail } from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../app/routes.js'
import { AuthButton, AuthField, AuthFormMessage, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'
import { getApiErrorMessage, login } from '../../services/authService.js'
import { loginSchema } from '../../features/auth/validation/authSchemas.js'
import useAuthStore from '../../features/auth/store/useAuthStore.js'

export default function LoginPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const formik = useFormik({
    initialValues: { email: location.state?.email || '', password: '', rememberMe: false },
    validationSchema: loginSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus(null)
      try {
        const response = await login(values)
        if (!response.accessToken) throw new Error('The server did not return an access token.')

        setSession({
          accessToken: response.accessToken,
          user: response.user,
          rememberMe: values.rememberMe,
        })

        const destination = location.state?.from?.pathname || ROUTES.APP
        navigate(destination, { replace: true })
      } catch (error) {
        setStatus({
          type: 'error',
          message: getApiErrorMessage(error, 'Sign in failed. Please check your details and try again.'),
        })
      }
    },
  })

  return (
    <AuthPageFrame
      eyebrow="YOUR LIBRARY IS WAITING"
      title="Welcome back"
      description="Sign in to pick up right where you left off. Your saved links are only a step away."
      footer={<>New to LinkVault? <Link to={ROUTES.REGISTER}>Create an account <FiArrowRight /></Link></>}
      afterFooter={<Link className="auth-home-button" to={ROUTES.HOME}><FiHome aria-hidden="true" /><span>Back to Home</span></Link>}
    >
      <form className="auth-form" onSubmit={formik.handleSubmit} noValidate>
        <AuthFormMessage message={location.state?.message} type="success" />
        <AuthFormMessage message={formik.status?.message} type={formik.status?.type} />
        <AuthField formik={formik} name="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" inputMode="email" icon={FiMail} />
        <AuthField formik={formik} name="password" label="Password" type="password" placeholder="Enter your password" autoComplete="current-password" icon={FiLock} />
        <div className="auth-inline-row">
          <label className="auth-check-row">
            <input type="checkbox" name="rememberMe" checked={formik.values.rememberMe} onChange={formik.handleChange} />
            Remember me
          </label>
          <Link to={ROUTES.FORGOT_PASSWORD} state={{ email: formik.values.email }}>Forgot password?</Link>
        </div>
        <AuthButton icon={FiLogIn} isLoading={formik.isSubmitting}>Sign in to LinkVault</AuthButton>
      </form>
    </AuthPageFrame>
  )
}
