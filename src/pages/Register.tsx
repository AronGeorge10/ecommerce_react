import { useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

const RegisterPage = () => {
  const { register } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '' })
  const [error, setError] = useState<string | null>(null)

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = await register(form)
    if (!result.ok) {
      setError(result.message ?? 'Unable to create account.')
      return
    }
    navigate('/')
  }

  return (
    <div className="card" style={{ maxWidth: '480px', marginInline: 'auto', marginTop: '3rem', padding: '2rem' }}>
      <h1 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Create account</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
        Earn points every time you shop.
      </p>
      {error && (
        <div className="card" style={{ padding: '0.75rem 1rem', borderLeft: '4px solid #dc2626', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      <form className="grid" style={{ gap: '1rem' }} onSubmit={handleSubmit}>
        <label>
          <span className="text-muted">Full name</span>
          <input
            type="text"
            name="name"
            required
            value={form.name}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '0.65rem 0.9rem',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              marginTop: '0.35rem',
            }}
          />
        </label>
        <label>
          <span className="text-muted">Email</span>
          <input
            type="email"
            name="email"
            required
            value={form.email}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '0.65rem 0.9rem',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              marginTop: '0.35rem',
            }}
          />
        </label>
        <label>
          <span className="text-muted">Password</span>
          <input
            type="password"
            name="password"
            required
            value={form.password}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '0.65rem 0.9rem',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              marginTop: '0.35rem',
            }}
          />
        </label>
        <label>
          <span className="text-muted">Address</span>
          <textarea
            name="address"
            rows={3}
            required
            value={form.address}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '0.65rem 0.9rem',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              marginTop: '0.35rem',
            }}
          />
        </label>
        <button type="submit" className="btn btn-primary" style={{ color: '#fff' }}>
          Sign up
        </button>
      </form>
      <p className="text-muted" style={{ marginTop: '1rem' }}>
        Already have an account?{' '}
        <Link to="/login" className="nav-link" style={{ padding: 0 }}>
          Login
        </Link>
      </p>
    </div>
  )
}

export default RegisterPage

