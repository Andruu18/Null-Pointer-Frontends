import { createContext } from 'react'
import type { User } from './api'

export interface AuthSession {
  token: string
  user: User
}

interface AuthContextValue {
  session: AuthSession | null
  login: (token: string, user: User) => void
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
