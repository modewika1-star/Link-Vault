import { useRef } from 'react'
import { useFormik } from 'formik'
import { FiArrowLeft, FiArrowRight, FiMail, FiShield } from 'react-icons/fi'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthButton, AuthPageFrame } from '../../components/auth/AuthComponents.jsx'
import { ROUTES } from '../../app/routes.js'

export default function OTPVerificationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const refs = useRef([])
  const email = location.state?.email || ''
  const formik = useFormik({
    initialValues: { otp: ['', '', '', '', '', ''] },
    onSubmit: values => {
      console.log('[LinkVault Auth UI] OTP form:', values)
      navigate(ROUTES.RESET_PASSWORD, { state: { email } })
    },
  })
  const updateDigit = (index, raw) => {
    const digit = raw.replace(/\D/g, '').slice(-1)
    const next = [...formik.values.otp]
    next[index] = digit
    formik.setFieldValue('otp', next)
    if (digit && index < 5) refs.current[index + 1]?.focus()
  }
  return (
    <AuthPageFrame eyebrow="ONE MORE STEP" title="Verify your email" description="Enter the six-digit code to continue. This screen is a visual flow only, so no code is actually sent." footer={<Link to={ROUTES.FORGOT_PASSWORD} state={{ email }}><FiArrowLeft /> Change email address</Link>}>
      <form className="auth-form" onSubmit={formik.handleSubmit}>
        <div className="auth-email-chip"><FiMail /><span>{email || 'you@example.com'}</span></div>
        <label className="auth-field">
          <span className="auth-field-label">6-digit verification code</span>
          <div className="auth-otp-row" dir="ltr">
            {Array.from({ length: 6 }, (_, index) => (
              <input
                key={index}
                ref={node => { refs.current[index] = node }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                maxLength={1}
                value={formik.values.otp[index]}
                onChange={event => updateDigit(index, event.target.value)}
                onKeyDown={event => {
                  if (event.key === 'Backspace' && !formik.values.otp[index] && index > 0) refs.current[index - 1]?.focus()
                }}
                onPaste={event => {
                  const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
                  if (pasted) {
                    event.preventDefault()
                    formik.setFieldValue('otp', Array.from({ length: 6 }, (_, digitIndex) => pasted[digitIndex] || ''))
                    refs.current[Math.min(pasted.length, 5)]?.focus()
                  }
                }}
                aria-label={`Verification digit ${index + 1}`}
              />
            ))}
          </div>
        </label>
        <div className="auth-otp-meta"><span><FiShield /> UI preview only</span><button type="button" onClick={() => console.info('[LinkVault Auth UI] Resend code clicked')}>Resend code</button></div>
        <AuthButton icon={FiArrowRight}>Verify and continue</AuthButton>
      </form>
    </AuthPageFrame>
  )
}
