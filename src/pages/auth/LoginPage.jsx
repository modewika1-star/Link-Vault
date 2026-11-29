import { useFormik } from 'formik'
import { FiArrowRight, FiHome, FiLock, FiLogIn, FiMail } from 'react-icons/fi'
import { Link, useLocation } from 'react-router-dom'
import { ROUTES } from '../../app/routes.js'
import { AuthButton, AuthField, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'

export default function LoginPage() {
  const location = useLocation()
  const formik = useFormik({
    initialValues: { email: location.state?.email || '', password: '', rememberMe: false },
    onSubmit: values => console.log('[LinkVault Auth UI] Login form:', values),
  })
  return (
    <AuthPageFrame
      eyebrow="YOUR LIBRARY IS WAITING"
      title="Welcome back"
      description="Sign in to pick up right where you left off. Your saved links are only a step away."
      footer={<>New to LinkVault? <Link to={ROUTES.REGISTER}>Create an account <FiArrowRight /></Link></>}
      afterFooter={<Link className="auth-home-button" to={ROUTES.HOME}><FiHome aria-hidden="true" /><span>Back to Home</span></Link>}
    >
      <form className="auth-form" onSubmit={formik.handleSubmit}>
        <AuthField formik={formik} name="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" inputMode="email" icon={FiMail} />
        <AuthField formik={formik} name="password" label="Password" type="password" placeholder="Enter your password" autoComplete="current-password" icon={FiLock} />
        <div className="auth-inline-row">
          <label className="auth-check-row"><input type="checkbox" name="rememberMe" checked={formik.values.rememberMe} onChange={formik.handleChange} />Remember me</label>
          <Link to={ROUTES.FORGOT_PASSWORD} state={{ email: formik.values.email }}>Forgot password?</Link>
        </div>
        <AuthButton icon={FiLogIn}>Sign in to LinkVault</AuthButton>
      </form>
    </AuthPageFrame>
  )
}
