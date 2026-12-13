import { useEffect, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { getCurrentUser } from '../auth/api'
import { useAuth } from '../auth/useAuth'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth()
  const [checking, setChecking] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function checkSession() {
      if (!session) return

      const result = await getCurrentUser(session.token)

      if (result.status === 401) {
        logout()
      } else if (!result.ok) {
        setError(result.message)
      }
      setChecking(false)
    }

    checkSession()
  }, [session, logout])

  if (!session) return <Navigate to="/login" replace />

  if (checking) {
    return <main className="auth-shell"><p role="status">Verificando tu sesión…</p></main>
  }

  if (error) {
    return (
      <main className="auth-shell">
        <section className="auth-card" aria-labelledby="session-error-title">
          <h1 id="session-error-title">No se pudo validar la sesión</h1>
          <p className="form-alert" role="alert">{error}</p>
          <button className="primary-button" type="button" onClick={() => window.location.reload()}>
            Intentar de nuevo
          </button>
        </section>
      </main>
    )
  }

  return children
}
