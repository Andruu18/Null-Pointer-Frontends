export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
}

export interface RegistrationData {
  firstName: string
  lastName: string
  email: string
  phone: string
  password: string
}

export interface LoginResult {
  token: string
  user: User
}

export class ApiError extends Error {
  public readonly status: number
  public readonly fieldErrors: Record<string, string>

  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '')

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function parseUser(value: unknown): User {
  if (
    !isRecord(value) ||
    typeof value.id !== 'string' ||
    typeof value.firstName !== 'string' ||
    typeof value.lastName !== 'string' ||
    typeof value.email !== 'string' ||
    typeof value.phone !== 'string'
  ) {
    throw new Error('El servidor devolvió datos de usuario con un formato inválido.')
  }

  return {
    id: value.id,
    firstName: value.firstName,
    lastName: value.lastName,
    email: value.email,
    phone: value.phone,
  }
}

async function request(path: string, init: RequestInit = {}): Promise<unknown> {
  const headers = new Headers(init.headers)
  if (init.body) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Comprueba que el backend esté funcionando.')
  }

  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === 'string'
        ? payload.message
        : `La solicitud falló (${response.status}).`
    const fieldErrors: Record<string, string> = {}

    if (isRecord(payload) && Array.isArray(payload.errors)) {
      for (const item of payload.errors) {
        if (
          isRecord(item) &&
          typeof item.field === 'string' &&
          typeof item.message === 'string'
        ) {
          fieldErrors[item.field] = item.message
        }
      }
    }

    throw new ApiError(message, response.status, fieldErrors)
  }

  if (payload === null) {
    throw new Error('El servidor devolvió una respuesta vacía o inválida.')
  }

  return payload
}

export async function registerUser(data: RegistrationData): Promise<void> {
  await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export async function loginUser(email: string, password: string): Promise<LoginResult> {
  const payload = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

  if (
    !isRecord(payload) ||
    typeof payload.token !== 'string' ||
    typeof payload.tokenType !== 'string' ||
    typeof payload.expiresIn !== 'string'
  ) {
    throw new Error('El servidor devolvió una respuesta de inicio de sesión inválida.')
  }

  return {
    token: payload.token,
    user: parseUser(payload.user),
  }
}

export async function getCurrentUser(token: string): Promise<User> {
  const payload = await request('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!isRecord(payload)) {
    throw new Error('El servidor devolvió una respuesta de sesión inválida.')
  }

  return parseUser(payload.user)
}
