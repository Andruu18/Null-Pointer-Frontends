import { useState, type ReactNode } from 'react'
import { AuthContext, type AuthSession } from './auth-state'
import type { User } from './api'

const STORAGE_KEY = 'cerca.auth'

function readStoredSession(): AuthSession | null {
  const storedValue = sessionStorage.getItem(STORAGE_KEY)
  return storedValue ? JSON.parse(storedValue) : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(readStoredSession)

  function login(token: string, user: User) {
    const nextSession = { token, user }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY)
    setSession(null)
  }

  return (
    <AuthContext.Provider value={{ session, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
