import { useRef, useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'

export function AuthField({
  formik, name, label, type = 'text', placeholder, autoComplete, icon: Icon, inputMode,
}) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  const showError = Boolean(formik.errors[name] && (formik.touched[name] || formik.submitCount > 0))
  const errorId = name + '-error'

  return (
    <label className="auth-field">
      <span className="auth-field-label">{label}</span>
      <span className={showError ? 'auth-input-wrap is-invalid' : 'auth-input-wrap'}>
        {Icon ? <Icon aria-hidden="true" /> : null}
        <input
          name={name}
          type={isPassword && visible ? 'text' : type}
          value={formik.values[name]}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          aria-invalid={showError}
          aria-describedby={showError ? errorId : undefined}
        />
        {isPassword ? (
          <button
            className="auth-password-toggle"
            type="button"
            onClick={() => setVisible((value) => !value)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <FiEyeOff /> : <FiEye />}
          </button>
        ) : null}
      </span>
      {showError ? <span className="auth-field-error" id={errorId}>{formik.errors[name]}</span> : null}
    </label>
  )
}

export function AuthOtpField({ formik, name = 'otp', label = '4-digit code', length = 4 }) {
  const refs = useRef([])
  const value = String(formik.values[name] || '')
  const digits = Array.from({ length }, (_, index) => value[index] || '')
  const showError = Boolean(formik.errors[name] && (formik.touched[name] || formik.submitCount > 0))
  const errorId = name + '-error'

  const setDigit = (index, rawValue) => {
    const entered = String(rawValue || '').replace(/\D/g, '')
    const next = [...digits]
    if (entered.length > 1) {
      entered.slice(0, length - index).split('').forEach((digit, offset) => {
        next[index + offset] = digit
      })
      formik.setFieldValue(name, next.join('').slice(0, length))
      refs.current[Math.min(index + entered.length, length - 1)]?.focus()
      return
    }
    next[index] = entered.slice(-1)
    formik.setFieldValue(name, next.join(''))
    if (entered && index < length - 1) refs.current[index + 1]?.focus()
  }

  const pasteCode = (event) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    event.preventDefault()
    formik.setFieldValue(name, pasted)
    refs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <label className="auth-field">
      <span className="auth-field-label">{label}</span>
      <div className={showError ? 'auth-otp-row is-invalid' : 'auth-otp-row'} dir="ltr">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(node) => { refs.current[index] = node }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={index === 0 ? length : 1}
            value={digit}
            onChange={(event) => setDigit(index, event.target.value)}
            onPaste={pasteCode}
            onBlur={() => formik.setFieldTouched(name, true)}
            onKeyDown={(event) => {
              if (event.key === 'Backspace' && !digits[index] && index > 0) {
                event.preventDefault()
                const next = [...digits]
                next[index - 1] = ''
                formik.setFieldValue(name, next.join(''))
                refs.current[index - 1]?.focus()
              }
              if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
              if (event.key === 'ArrowRight' && index < length - 1) refs.current[index + 1]?.focus()
            }}
            aria-label={'Code digit ' + (index + 1)}
            aria-invalid={showError}
            aria-describedby={showError ? errorId : undefined}
          />
        ))}
      </div>
      {showError ? <span className="auth-field-error" id={errorId}>{formik.errors[name]}</span> : null}
    </label>
  )
}

export function AuthButton({ children, icon: Icon, type = 'submit', isLoading = false, disabled = false }) {
  return (
    <button className="auth-submit-button" type={type} disabled={disabled || isLoading} aria-busy={isLoading}>
      {isLoading ? <span className="auth-button-spinner" aria-hidden="true" /> : Icon ? <Icon aria-hidden="true" /> : null}
      <span>{isLoading ? 'Please wait...' : children}</span>
    </button>
  )
}

export function AuthFormMessage({ message, type = 'error' }) {
  if (!message) return null
  return (
    <div className={'auth-form-message is-' + type} role={type === 'error' ? 'alert' : 'status'}>
      {message}
    </div>
  )
}

export function AuthPageFrame({ eyebrow, title, description, children, footer, afterFooter }) {
  return (
    <div className="auth-page-frame">
      <header className="auth-page-heading">
        <span className="auth-page-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{description}</p>
      </header>
      <section className="auth-form-card">{children}</section>
      {footer ? <div className="auth-page-footer">{footer}</div> : null}
      {afterFooter ? <div className="auth-page-after-footer">{afterFooter}</div> : null}
    </div>
  )
}
