import { useFormik } from 'formik'
import { FiArrowLeft, FiCheckCircle, FiLock } from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthButton, AuthField, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'
import { ROUTES } from '../../app/routes.js'

export default function ResetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const email = location.state?.email || ''
  const formik = useFormik({
    initialValues: { password: '', confirmPassword: '' },
    onSubmit: values => {
      console.log('[LinkVault Auth UI] Reset password form:', values)
      navigate(ROUTES.LOGIN, { state: { email } })
    },
  })
  return (
    <AuthPageFrame eyebrow="CHOOSE A NEW PASSWORD" title="Reset your password" description="Create a new password for your LinkVault account. Your entries here are not saved or sent anywhere." footer={<Link to={ROUTES.LOGIN} state={{ email }}><FiArrowLeft /> Back to sign in</Link>}>
      <form className="auth-form" onSubmit={formik.handleSubmit}>
        {email ? <div className="auth-email-chip"><FiCheckCircle /><span>{email}</span></div> : null}
        <AuthField formik={formik} name="password" label="New password" type="password" placeholder="Enter a new password" autoComplete="new-password" icon={FiLock} />
        <AuthField formik={formik} name="confirmPassword" label="Confirm new password" type="password" placeholder="Enter your new password again" autoComplete="new-password" icon={FiLock} />
        <p className="auth-form-note">Password rules and validation will be added in a later task.</p>
        <AuthButton icon={FiCheckCircle}>Save new password</AuthButton>
      </form>
    </AuthPageFrame>
  )
}
