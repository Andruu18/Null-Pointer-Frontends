import Brand from '../components/Brand'
import { useAuth } from '../auth/useAuth'

export default function HomePage() {
  const { session, logout } = useAuth()

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="private-home-title">
        <Brand />
        <p className="eyebrow">Sesión protegida</p>
        <h1 id="private-home-title">Hola, {session?.user.name}</h1>
        <p className="intro">Has iniciado sesión correctamente.</p>
        <button className="secondary-button" type="button" onClick={logout}>
          Cerrar sesión
        </button>
      </section>
    </main>
  )
}
