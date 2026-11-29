import { useState } from 'react'
import { FiEye, FiEyeOff } from 'react-icons/fi'

export function AuthField({ formik, name, label, type = 'text', placeholder, autoComplete, icon: Icon, inputMode }) {
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'
  return (
    <label className="auth-field">
      <span className="auth-field-label">{label}</span>
      <span className="auth-input-wrap">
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
          aria-invalid={Boolean(formik.touched[name] && formik.errors[name])}
        />
        {isPassword ? (
          <button className="auth-password-toggle" type="button" onClick={() => setVisible(value => !value)} aria-label={visible ? 'Hide password' : 'Show password'}>
            {visible ? <FiEyeOff /> : <FiEye />}
          </button>
        ) : null}
      </span>
    </label>
  )
}

export function AuthButton({ children, icon: Icon, type = 'submit' }) {
  return <button className="auth-submit-button" type={type}>{Icon ? <Icon aria-hidden="true" /> : null}<span>{children}</span></button>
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
