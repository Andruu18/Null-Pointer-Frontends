import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser, type FieldErrors } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import Brand from '../components/Brand'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})

    const errors: FieldErrors = {}
    if (!email.trim()) errors.email = 'Ingresa tu correo.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = 'Ingresa un correo válido.'
    }
    if (!password) errors.password = 'Ingresa tu contraseña.'

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setIsSubmitting(true)
    const result = await loginUser(email.trim(), password)
    setIsSubmitting(false)

    if (result.ok && result.token && result.user) {
      login(result.token, result.user)
      navigate('/app', { replace: true })
      return
    }

    setFieldErrors(result.errors)
    setError(result.ok ? 'El servidor no devolvió un token de sesión.' : result.message)
  }

  return (
    <main className="auth-shell">
      <section className="auth-card login-card" aria-labelledby="login-title">
        <Brand />
        <p className="brand-tagline">Acompañamiento y cuidado familiar</p>
        <p className="eyebrow">¡Bienvenido/a!</p>
        <h1 id="login-title">Inicia sesión</h1>
        <p className="intro">Inicia sesión para continuar.</p>

        {error && <p className="form-alert" role="alert">{error}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="sr-only" htmlFor="login-email">Correo electrónico</label>
            <div className={fieldErrors.email ? 'input-control input-error' : 'input-control'}>
              <svg className="input-icon" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                <path d="m5 7 7 5.5L19 7" />
              </svg>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                placeholder="Correo electrónico"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              />
            </div>
            {fieldErrors.email && <span className="field-error" id="login-email-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-field">
            <label className="sr-only" htmlFor="login-password">Contraseña</label>
            <div className={fieldErrors.password ? 'input-control input-error' : 'input-control'}>
              <svg className="input-icon" viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2.5" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
              </svg>
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Contraseña"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              />
              <button
                className="password-visibility"
                type="button"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A10.7 10.7 0 0 1 12 5c5.4 0 9 7 9 7a15.4 15.4 0 0 1-3.2 3.8M6.2 6.3C3.9 8 3 12 3 12s3.6 7 9 7a9.5 9.5 0 0 0 3-.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 12s3.6-7 9-7 9 7 9 7-3.6 7-9 7-9-7-9-7Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                )}
              </button>
            </div>
            {fieldErrors.password && <span className="field-error" id="login-password-error">{fieldErrors.password}</span>}
          </div>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Ingresando…' : 'Iniciar sesión'}
          </button>
        </form>

        <div className="auth-divider"><span>o</span></div>
        <Link className="secondary-button" to="/register">Crear cuenta</Link>
        <p className="auth-switch">¿Aún no tienes cuenta?</p>
      </section>
    </main>
  )
}
