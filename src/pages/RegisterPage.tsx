import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { registerUser, type FieldErrors, type RegisterData } from '../auth/api'
import Brand from '../components/Brand'
import FormField from '../components/FormField'

const emptyForm: RegisterData = {
  name: '',
  lastname: '',
  email: '',
  phone: '',
  password: '',
}

export default function RegisterPage() {
  const [values, setValues] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: keyof RegisterData, value: string) {
    setValues({ ...values, [field]: value })
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setFieldErrors({})
    setSuccess(false)

    const errors: FieldErrors = {}
    if (!values.name.trim()) errors.name = 'Ingresa tu nombre.'
    if (!values.lastname.trim()) errors.lastname = 'Ingresa tu apellido.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      errors.email = 'Ingresa un correo válido.'
    }
    if (values.phone.trim().length < 7) errors.phone = 'Ingresa un teléfono válido.'
    if (values.password.length < 8) {
      errors.password = 'La contraseña debe tener al menos 8 caracteres.'
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    setIsSubmitting(true)
    const result = await registerUser({
      name: values.name.trim(),
      lastname: values.lastname.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      password: values.password,
    })
    setIsSubmitting(false)

    if (result.ok) {
      setValues(emptyForm)
      setSuccess(true)
      return
    }

    setFieldErrors(result.errors)
    setError(result.message)
  }

  return (
    <main className="auth-shell">
      <section className="auth-card register-card" aria-labelledby="register-title">
        <Brand />
        <p className="eyebrow">Empieza aquí</p>
        <h1 id="register-title">Crea tu cuenta</h1>
        <p className="intro">Completa tus datos para usar Cerca de forma personal.</p>

        {success && (
          <p className="success-message" role="status">
            Tu cuenta se creó correctamente. Ya puedes iniciar sesión.
          </p>
        )}
        {error && <p className="form-alert" role="alert">{error}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="name-fields">
            <FormField
              id="register-name"
              label="Nombre"
              autoComplete="given-name"
              maxLength={80}
              value={values.name}
              error={fieldErrors.name}
              onChange={(value) => updateField('name', value)}
            />
            <FormField
              id="register-lastname"
              label="Apellido"
              autoComplete="family-name"
              maxLength={80}
              value={values.lastname}
              error={fieldErrors.lastname}
              onChange={(value) => updateField('lastname', value)}
            />
          </div>

          <FormField
            id="register-email"
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            value={values.email}
            error={fieldErrors.email}
            onChange={(value) => updateField('email', value)}
          />
          <FormField
            id="register-phone"
            label="Teléfono"
            type="tel"
            autoComplete="tel"
            maxLength={25}
            value={values.phone}
            error={fieldErrors.phone}
            onChange={(value) => updateField('phone', value)}
          />
          <FormField
            id="register-password"
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            maxLength={72}
            value={values.password}
            error={fieldErrors.password}
            hint="Mínimo 8 caracteres."
            onChange={(value) => updateField('password', value)}
          />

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
