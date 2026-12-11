import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../app/routes.js'
import useAuthStore from '../features/auth/store/useAuthStore.js'

export default function LogoutPage() {
  const navigate = useNavigate()
  const clearSession = useAuthStore((state) => state.clearSession)

  useEffect(() => {
    clearSession()
    navigate(ROUTES.LOGIN, { replace: true })
  }, [clearSession, navigate])

  return null
}
