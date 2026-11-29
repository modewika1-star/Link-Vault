import { useFormik } from 'formik'
import { FiArrowLeft, FiArrowRight, FiMail, FiSend } from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../app/routes.js'
import { AuthButton, AuthField, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'

export default function ForgetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const formik = useFormik({
    initialValues: { email: location.state?.email || '' },
    onSubmit: values => {
      console.log('[LinkVault Auth UI] Forgot password form:', values)
      navigate(ROUTES.VERIFY_OTP, { state: { email: values.email } })
    },
  })
  return (
    <AuthPageFrame eyebrow="ACCOUNT RECOVERY" title="Forgot your password?" description="It happens. Enter the email address linked to your account and continue to the verification screen." footer={<Link to={ROUTES.LOGIN} state={{ email: formik.values.email }}><FiArrowLeft /> Back to sign in</Link>}>
      <form className="auth-form" onSubmit={formik.handleSubmit}>
        <AuthField formik={formik} name="email" label="Email address" type="email" placeholder="you@example.com" autoComplete="email" inputMode="email" icon={FiMail} />
        <p className="auth-form-note">You will move to the OTP screen as a UI preview. No email will be sent.</p>
        <AuthButton icon={FiSend}>Continue <FiArrowRight /></AuthButton>
      </form>
    </AuthPageFrame>
  )
}
