import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api, getApiErrorMessage } from '../api'
import { Message } from '../components/Message'

type RegisterForm = {
  email: string
  firstName: string
  lastName: string
  password: string
}

const emptyForm: RegisterForm = {
  email: '',
  firstName: '',
  lastName: '',
  password: '',
}

function startsWithUppercase(value: string): boolean {
  return /^[A-Z]/.test(value)
}

export function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState<RegisterForm>(emptyForm)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function updateField(field: keyof RegisterForm, value: string) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setError('')

    if (!form.email || !form.firstName || !form.lastName || !form.password) {
      setError('Completa todos los campos antes de registrarte.')
      return
    }

    const trimmedForm = {
      email: form.email.trim(),
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      password: form.password,
    }

    if (!startsWithUppercase(trimmedForm.firstName) || !startsWithUppercase(trimmedForm.lastName)) {
      setError('El nombre y el apellido deben empezar con mayuscula.')
      return
    }

    if (trimmedForm.password.length < 8) {
      setError('La contrasena debe tener al menos 8 caracteres.')
      return
    }

    setIsSubmitting(true)

    try {
      await api.post('/users/register', trimmedForm)
      setMessage('Registro exitoso. Te llevamos al login.')
      setForm(emptyForm)
      window.setTimeout(() => navigate('/login'), 900)
    } catch (apiError) {
      setError(getApiErrorMessage(apiError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="page-grid auth-grid">
      <div className="page-intro">
        <p className="eyebrow">Cuenta nueva</p>
        <h1>Registro</h1>
        <p>
          Crea tu usuario para poder reservar vuelos. El backend valida nombres,
          correo y fuerza de la contrasena.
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
            placeholder="ana.garcia@utec.edu.pe"
          />
        </label>

        <div className="two-columns">
          <label>
            Nombre
            <input
              className="input input-bordered"
              value={form.firstName}
              onChange={(event) => updateField('firstName', event.target.value)}
              placeholder="Ana"
            />
          </label>

          <label>
            Apellido
            <input
              className="input input-bordered"
              value={form.lastName}
              onChange={(event) => updateField('lastName', event.target.value)}
              placeholder="Garcia"
            />
          </label>
        </div>

        <label>
          Contrasena
          <input
            className="input input-bordered"
            type="password"
            value={form.password}
            onChange={(event) => updateField('password', event.target.value)}
            placeholder="Password1"
          />
        </label>

        {error && <Message type="error">{error}</Message>}
        {message && <Message type="success">{message}</Message>}

        <button type="submit" className="btn btn-primary primary-button" disabled={isSubmitting}>
          {isSubmitting ? 'Registrando...' : 'Registrarme'}
        </button>

        <p className="form-footer">
          Ya tienes cuenta? <Link className="link link-primary" to="/login">Inicia sesion</Link>
        </p>
      </form>
    </section>
  )
}
