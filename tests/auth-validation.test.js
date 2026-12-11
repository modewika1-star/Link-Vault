import assert from 'node:assert/strict'
import test from 'node:test'
import {
  forgotPasswordSchema,
  loginSchema,
  otpSchema,
  resetPasswordSchema,
  signupSchema,
} from '../src/features/auth/validation/authSchemas.js'

const validPassword = 'VaultPass1!'
const validSignup = {
  fullName: 'Ahmed Ali',
  email: 'ahmed@example.com',
  password: validPassword,
  confirmPassword: validPassword,
}

test('signup accepts valid registration details', async () => {
  const result = await signupSchema.validate(validSignup)
  assert.equal(result.email, 'ahmed@example.com')
})

test('signup rejects invalid email addresses', async () => {
  await assert.rejects(
    signupSchema.validate({ ...validSignup, email: 'not-an-email' }),
    { name: 'ValidationError' },
  )
})

test('signup rejects passwords that do not satisfy backend complexity rules', async () => {
  const weakPasswords = [
    'lowercase1!',
    'UPPERCASE1!',
    'NoNumber!!',
    'NoSpecial1',
    'Short1!',
  ]

  for (const password of weakPasswords) {
    await assert.rejects(
      signupSchema.validate({
        ...validSignup,
        password,
        confirmPassword: password,
      }),
      { name: 'ValidationError' },
    )
  }
})

test('signup requires matching password confirmation', async () => {
  await assert.rejects(
    signupSchema.validate({ ...validSignup, confirmPassword: 'Different1!' }),
    { name: 'ValidationError' },
  )
})

test('OTP validation accepts exactly four numeric digits', async () => {
  await assert.doesNotReject(otpSchema.validate({ otp: '0427' }))
  for (const otp of ['123', '12345', '12a4', '']) {
    await assert.rejects(otpSchema.validate({ otp }), { name: 'ValidationError' })
  }
})

test('login requires a valid email and a password', async () => {
  await assert.doesNotReject(loginSchema.validate({ email: 'a@b.com', password: 'old-password' }))
  await assert.rejects(loginSchema.validate({ email: 'bad-email', password: 'anything' }), {
    name: 'ValidationError',
  })
  await assert.rejects(loginSchema.validate({ email: 'a@b.com', password: '' }), {
    name: 'ValidationError',
  })
})

test('forgot password requires a valid email', async () => {
  await assert.doesNotReject(forgotPasswordSchema.validate({ email: 'a@b.com' }))
  await assert.rejects(forgotPasswordSchema.validate({ email: 'bad-email' }), {
    name: 'ValidationError',
  })
})

test('reset password validates OTP, password complexity, and confirmation', async () => {
  await assert.doesNotReject(resetPasswordSchema.validate({
    otp: '1234',
    newPassword: validPassword,
    confirmNewPassword: validPassword,
  }))
  await assert.rejects(resetPasswordSchema.validate({
    otp: '12345',
    newPassword: validPassword,
    confirmNewPassword: validPassword,
  }), { name: 'ValidationError' })
  await assert.rejects(resetPasswordSchema.validate({
    otp: '1234',
    newPassword: validPassword,
    confirmNewPassword: 'OtherPass1!',
  }), { name: 'ValidationError' })
})
