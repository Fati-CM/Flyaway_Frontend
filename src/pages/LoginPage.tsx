import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Message } from '../components/Message'
import { useAuth } from '../context/useAuth'

type LoginForm = {
  email: string
  password: string
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [form, setForm] = useState<LoginForm>({
    email: 'ana.garcia@utec.edu.pe',
    password: 'Password1',
  })
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const destination =
    typeof location.state === 'object' &&
    location.state !== null &&
    'from' in location.state &&
    typeof location.state.from === 'string'
      ? location.state.from
      : '/flights'

  function updateField(field: keyof LoginForm, value: string) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!form.email || !form.password) {
      setError('Ingresa tu email y contrasena.')
      return
    }

    setIsSubmitting(true)

    try {
      await login(form.email, form.password)
      navigate(destination, { replace: true })
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Credenciales incorrectas.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="page-grid auth-grid">
      <div className="page-intro">
        <p className="eyebrow">Bienvenida de vuelta</p>
        <h1>Login</h1>
        <p>
          Inicia sesion para reservar vuelos y guardar tus reservas en este navegador.
        </p>
      </div>

      <form className="card panel form-panel bg-base-100" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            className="input input-bordered"
            type="email"
            value={form.email}
            onChange={(event) => updateField('email', event.target.value)}
          />
        </label>

        <label>
          Contrasena
          <input
            className="input input-bordered"
            type="password"
            value={form.password}
            onChange={(event) => updateField('password', event.target.value)}
          />
        </label>

        {error && <Message type="error">{error}</Message>}

        <button type="submit" className="btn btn-primary primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Ingresando...' : 'Iniciar sesion'}
        </button>

        <p className="form-footer">
          No tienes cuenta? <Link className="link link-primary" to="/register">Registrate</Link>
        </p>
      </form>
    </section>
  )
}
