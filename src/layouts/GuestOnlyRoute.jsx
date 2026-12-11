import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { ROUTES } from '../app/routes.js'
import { getApiErrorMessage, getProfile } from '../services/authService.js'
import useAuthStore from '../features/auth/store/useAuthStore.js'

export default function GuestOnlyRoute({ children }) {
  const accessToken = useAuthStore((state) => state.accessToken)
  const setUser = useAuthStore((state) => state.setUser)
  const clearSession = useAuthStore((state) => state.clearSession)
  const [verifiedToken, setVerifiedToken] = useState(null)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    if (!accessToken) return () => { active = false }
    getProfile()
      .then((profile) => {
        if (!active) return
        setUser(profile)
        setError(null)
        setVerifiedToken(accessToken)
      })
      .catch((requestError) => {
        if (!active) return
        if (requestError?.response?.status === 401 || requestError?.response?.status === 404) {
          clearSession()
          setVerifiedToken(null)
          return
        }
        setError({ token: accessToken, message: getApiErrorMessage(requestError, 'We could not verify your session.') })
      })
    return () => { active = false }
  }, [accessToken, attempt, clearSession, setUser])

  if (!accessToken) return children
  if (verifiedToken === accessToken) return <Navigate to={ROUTES.APP} replace />
  if (error?.token === accessToken) {
    return (
      <main className="auth-session-check">
        <h1>Unable to verify your session</h1>
        <p role="alert">{error.message}</p>
        <button className="auth-submit-button" type="button" onClick={() => { setError(null); setAttempt((value) => value + 1) }}>Try again</button>
        <button className="auth-session-link" type="button" onClick={clearSession}>Continue to sign in</button>
      </main>
    )
  }
  return <main className="auth-session-check" role="status">Checking your session...</main>
}
