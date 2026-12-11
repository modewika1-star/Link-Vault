import * as Yup from 'yup'

const emailField = Yup.string()
  .trim()
  .email('Enter a valid email address.')
  .required('Email address is required.')

const passwordField = (label = 'Password') => Yup.string()
  .required(label + ' is required.')
  .min(8, label + ' must be at least 8 characters.')
  .matches(/[A-Z]/, label + ' must contain at least one uppercase letter.')
  .matches(/[a-z]/, label + ' must contain at least one lowercase letter.')
  .matches(/[0-9]/, label + ' must contain at least one number.')
  .matches(/[@$!%*?&]/, label + ' must contain a special character (@$!%*?&).')

export const signupSchema = Yup.object({
  fullName: Yup.string().trim().required('Full name is required.'),
  email: emailField,
  password: passwordField(),
  confirmPassword: Yup.string()
    .required('Please confirm your password.')
    .oneOf([Yup.ref('password')], 'Passwords must match.'),
})

export const loginSchema = Yup.object({
  email: emailField,
  password: Yup.string().required('Password is required.'),
})

export const forgotPasswordSchema = Yup.object({
  email: emailField,
})

export const otpSchema = Yup.object({
  otp: Yup.string()
    .required('The verification code is required.')
    .matches(/^[0-9]{4}$/, 'Enter the 4-digit code sent to your email.'),
})

export const resetPasswordSchema = Yup.object({
  otp: Yup.string()
    .required('The reset code is required.')
    .matches(/^[0-9]{4}$/, 'Enter the 4-digit reset code.'),
  newPassword: passwordField('New password'),
  confirmNewPassword: Yup.string()
    .required('Please confirm your new password.')
    .oneOf([Yup.ref('newPassword')], 'Passwords must match.'),
})
