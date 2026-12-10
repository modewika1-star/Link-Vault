import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { ROUTES } from '../app/routes.js'
import { getApiErrorMessage, getProfile } from '../services/authService.js'
import useAuthStore from '../features/auth/store/useAuthStore.js'

export default function ProtectedRoute({ children }) {
  const location = useLocation()
  const accessToken = useAuthStore((state) => state.accessToken)
  const setUser = useAuthStore((state) => state.setUser)
  const clearSession = useAuthStore((state) => state.clearSession)
  const [status, setStatus] = useState(accessToken ? 'loading' : 'unauthenticated')
  const [errorMessage, setErrorMessage] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    if (!accessToken) {
      setStatus('unauthenticated')
      return () => { active = false }
    }

    setStatus('loading')
    setErrorMessage('')
    getProfile()
      .then((profile) => {
        if (!active) return
        setUser(profile)
        setStatus('authenticated')
      })
      .catch((error) => {
        if (!active) return
        if (error?.response?.status === 401 || error?.response?.status === 404) {
          clearSession()
          setStatus('unauthenticated')
          return
        }
        setErrorMessage(getApiErrorMessage(error, 'We could not verify your session.'))
        setStatus('error')
      })

    return () => { active = false }
  }, [accessToken, attempt, clearSession, setUser])

  if (!accessToken || status === 'unauthenticated') {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location }} />
  }

  if (status === 'loading') {
    return <main className="auth-session-check" role="status">Checking your session...</main>
  }

  if (status === 'error') {
    return (
      <main className="auth-session-check">
        <h1>Unable to verify your session</h1>
        <p role="alert">{errorMessage}</p>
        <button className="auth-submit-button" type="button" onClick={() => setAttempt((value) => value + 1)}>
          Try again
        </button>
        <button className="auth-session-link" type="button" onClick={clearSession}>
          Sign in again
        </button>
      </main>
    )
  }

  return children
}
