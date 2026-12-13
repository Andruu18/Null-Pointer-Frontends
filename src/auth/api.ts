export interface User {
  _id: string
  name: string
  lastname: string
  email: string
  phone: string
}

export interface RegisterData {
  name: string
  lastname: string
  email: string
  phone: string
  password: string
}

export interface FieldErrors {
  name?: string
  lastname?: string
  email?: string
  phone?: string
  password?: string
}

// Lo que responde el backend
interface ResponseBody {
  message?: string
  errors?: { path: keyof FieldErrors; msg: string }[]
  token?: string
  user?: User
}

// Lo que reciben las pantallas
export interface ApiResult {
  ok: boolean
  status: number
  message: string
  errors: FieldErrors
  token?: string
  user?: User
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001'

async function request(path: string, options?: RequestInit): Promise<ApiResult> {
  try {
    const response = await fetch(`${API_URL}${path}`, options)
    const body: ResponseBody = await response.json().catch(() => ({}))

    const errors: FieldErrors = {}
    body.errors?.forEach((error) => {
      errors[error.path] = error.msg
    })

    let message = body.message ?? ''
    if (!response.ok && !message) {
      message = body.errors?.[0]?.msg ?? `La solicitud falló (${response.status}).`
    }

    return {
      ok: response.ok,
      status: response.status,
      message,
      errors,
      token: body.token,
      user: body.user,
    }
  } catch {
    return {
      ok: false,
      status: 0,
      message: 'No se pudo conectar con el servidor. Comprueba que el backend esté funcionando.',
      errors: {},
    }
  }
}

function post(path: string, data: object) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export function registerUser(data: RegisterData) {
  return post('/auth/register', data)
}

export function loginUser(email: string, password: string) {
  return post('/auth/login', { email, password })
}

export function getCurrentUser(token: string) {
  return request('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
}
