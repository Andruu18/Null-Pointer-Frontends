import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ApiError, getCurrentUser, loginUser, registerUser } from './auth/api'
import { useAuth } from './auth/useAuth'
import cercaLogo from './assets/cerca-logo.png'
import './App.css'

function HomeRedirect() {
  const { session } = useAuth()
  return <Navigate to={session ? '/app' : '/login'} replace />
}

function PublicOnly({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  return session ? <Navigate to="/app" replace /> : children
}

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Cerca, inicio">
      <span className="brand-mark-frame" aria-hidden="true">
        <img className="brand-mark" src={cercaLogo} alt="" />
      </span>
      <span>Cerca</span>
    </Link>
  )
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { session, logout } = useAuth()
  const [userError, setUserError] = useState('')
  const [checking, setChecking] = useState(true)
  const [verifiedUser, setVerifiedUser] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!session) return

    let active = true

    void getCurrentUser(session.token)
      .then(() => {
        if (active) setVerifiedUser(true)
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && error.status === 401) {
          logout()
          return
        }
        setUserError(
          error instanceof Error ? error.message : 'No se pudo verificar la sesión.',
        )
      })
      .finally(() => {
        if (active) setChecking(false)
      })

    return () => {
      active = false
    }
  }, [attempt, logout, session])

  if (!session) return <Navigate to="/login" replace />

  if (checking && !verifiedUser) {
    return <main className="auth-shell"><p role="status">Verificando tu sesión…</p></main>
  }

  if (userError) {
    return (
      <main className="auth-shell">
        <section className="auth-card" aria-labelledby="session-error-title">
          <h1 id="session-error-title">No se pudo validar la sesión</h1>
          <p className="form-alert" role="alert">{userError}</p>
          <button
            className="primary-button"
            type="button"
            onClick={() => {
              setVerifiedUser(false)
              setUserError('')
              setChecking(true)
              setAttempt((current) => current + 1)
            }}
          >
            Intentar de nuevo
          </button>
        </section>
      </main>
    )
  }

  return children
}

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const state = location.state
  const successMessage =
    typeof state === 'object' &&
    state !== null &&
    'message' in state &&
    typeof state.message === 'string'
      ? state.message
      : ''

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})

    const errors: Record<string, string> = {}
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
    try {
      const result = await loginUser(email.trim(), password)
      login(result.token, result.user)
      navigate('/app', { replace: true })
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        setFieldErrors(submitError.fieldErrors)
      }
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'No se pudo iniciar sesión. Inténtalo de nuevo.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card login-card" aria-labelledby="login-title">
        <Brand />
        <p className="brand-tagline">Acompañamiento y cuidado familiar</p>
        <p className="eyebrow">¡Bienvenido/a!</p>
        <h1 id="login-title">Inicia sesión</h1>
        <p className="intro">Inicia sesión para continuar.</p>

        {successMessage && <p className="success-message" role="status">{successMessage}</p>}
        {error && <p className="form-alert" role="alert">{error}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="sr-only" htmlFor="login-email">Correo electrónico</label>
            <div className="input-control">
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
            <div className="input-control">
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

function RegisterPage() {
  const navigate = useNavigate()
  const [values, setValues] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})

    const errors: Record<string, string> = {}
    if (!values.firstName.trim()) errors.firstName = 'Ingresa tu nombre.'
    if (!values.lastName.trim()) errors.lastName = 'Ingresa tu apellido.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = 'Ingresa un correo válido.'
    }
    if (values.phone.trim().length < 7) errors.phone = 'Ingresa un teléfono válido.'
    if (values.password.length < 8) {
      errors.password = 'La contraseña debe tener al menos 8 caracteres.'
    } else if (new TextEncoder().encode(values.password).length > 72) {
      errors.password = 'La contraseña no puede superar 72 bytes.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setIsSubmitting(true)
    try {
      await registerUser({
        ...values,
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
      })
      navigate('/login', {
        replace: true,
        state: { message: 'Tu cuenta se creó correctamente. Ya puedes iniciar sesión.' },
      })
    } catch (submitError) {
      if (submitError instanceof ApiError) {
        setFieldErrors(submitError.fieldErrors)
      }
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'No se pudo crear la cuenta. Inténtalo de nuevo.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card register-card" aria-labelledby="register-title">
        <Brand />
        <p className="eyebrow">Empieza aquí</p>
        <h1 id="register-title">Crea tu cuenta</h1>
        <p className="intro">Completa tus datos para usar Cerca de forma personal.</p>

        {error && <p className="form-alert" role="alert">{error}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="name-fields">
            <div className="form-field">
              <label htmlFor="register-first-name">Nombre</label>
              <input
                id="register-first-name"
                name="firstName"
                autoComplete="given-name"
                required
                maxLength={80}
                value={values.firstName}
                onChange={(event) => updateField('firstName', event.target.value)}
                aria-invalid={Boolean(fieldErrors.firstName)}
                aria-describedby={fieldErrors.firstName ? 'register-first-name-error' : undefined}
              />
              {fieldErrors.firstName && <span className="field-error" id="register-first-name-error">{fieldErrors.firstName}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="register-last-name">Apellido</label>
              <input
                id="register-last-name"
                name="lastName"
                autoComplete="family-name"
                required
                maxLength={80}
                value={values.lastName}
                onChange={(event) => updateField('lastName', event.target.value)}
                aria-invalid={Boolean(fieldErrors.lastName)}
                aria-describedby={fieldErrors.lastName ? 'register-last-name-error' : undefined}
              />
              {fieldErrors.lastName && <span className="field-error" id="register-last-name-error">{fieldErrors.lastName}</span>}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="register-email">Correo electrónico</label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              required
              value={values.email}
              onChange={(event) => updateField('email', event.target.value)}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
            />
            {fieldErrors.email && <span className="field-error" id="register-email-error">{fieldErrors.email}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="register-phone">Teléfono</label>
            <input
              id="register-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              minLength={7}
              maxLength={25}
              value={values.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? 'register-phone-error' : undefined}
            />
            {fieldErrors.phone && <span className="field-error" id="register-phone-error">{fieldErrors.phone}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="register-password">Contraseña</label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={values.password}
              onChange={(event) => updateField('password', event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'register-password-error' : 'password-hint'}
            />
            <span className={fieldErrors.password ? 'field-error' : 'field-hint'} id={fieldErrors.password ? 'register-password-error' : 'password-hint'}>
              {fieldErrors.password ?? 'Mínimo 8 caracteres.'}
            </span>
          </div>

          <button className="primary-button" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <p className="auth-switch">
          ¿Ya tienes cuenta? <Link to="/login">Iniciar sesión</Link>
        </p>
      </section>
    </main>
  )
}

function PrivateHome() {
  const { session, logout } = useAuth()

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="private-home-title">
        <Brand />
        <p className="eyebrow">Sesión protegida</p>
        <h1 id="private-home-title">Hola, {session?.user.firstName}</h1>
        <p className="intro">Has iniciado sesión correctamente.</p>
        <button className="secondary-button" type="button" onClick={logout}>
          Cerrar sesión
        </button>
      </section>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
        <Route path="/register" element={<PublicOnly><RegisterPage /></PublicOnly>} />
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <PrivateHome />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
