import { useFormik } from 'formik'
import { FiArrowRight, FiHome, FiLock, FiMail, FiUser, FiUserPlus } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../app/routes.js'
import { AuthButton, AuthField, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'

export default function RegisterPage() {
  const formik = useFormik({
    initialValues: { fullName: '', email: '', password: '', confirmPassword: '' },
    onSubmit: values => console.log('[LinkVault Auth UI] Register form:', values),
  })
  return (
    <AuthPageFrame
      eyebrow="START YOUR LINK LIBRARY"
      title="Create your account"
      description="Set up your personal space and keep the useful things you find close at hand."
      footer={<>Already have an account? <Link to={ROUTES.LOGIN}>Sign in <FiArrowRight /></Link></>}
      afterFooter={<Link className="auth-home-button" to={ROUTES.HOME}><FiHome aria-hidden="true" /><span>Back to Home</span></Link>}
    >
      <form className="auth-form" onSubmit={formik.handleSubmit}>
        <AuthField formik={formik} name="fullName" label="Full name" placeholder="Your name" autoComplete="name" icon={FiUser} />
        <AuthField formik={formik} name="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" inputMode="email" icon={FiMail} />
        <AuthField formik={formik} name="password" label="Password" type="password" placeholder="Create a password" autoComplete="new-password" icon={FiLock} />
        <AuthField formik={formik} name="confirmPassword" label="Confirm password" type="password" placeholder="Enter your password again" autoComplete="new-password" icon={FiLock} />
        <AuthButton icon={FiUserPlus}>Create account</AuthButton>
      </form>
    </AuthPageFrame>
  )
}
