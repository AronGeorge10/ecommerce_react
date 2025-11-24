import { useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

const LoginPage = () => {
  const { login } = useStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const redirectPath = (location.state as { from?: string } | null)?.from ?? '/'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (!result.ok) {
      setError(result.message ?? 'Unable to login.')
      return
    }
    navigate(redirectPath, { replace: true })
  }

  return (
    <div className="card" style={{ maxWidth: '420px', marginInline: 'auto', marginTop: '3rem', padding: '2rem' }}>
      <h1 style={{ marginTop: 0, marginBottom: '0.5rem' }}>Login</h1>
      <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
        Access your cart, rewards and profile.
      </p>
      {error && (
        <div className="card" style={{ padding: '0.75rem 1rem', borderLeft: '4px solid #dc2626', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      <form className="grid" style={{ gap: '1rem' }} onSubmit={handleSubmit}>
        <label>
          <span className="text-muted">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setEmail(event.target.value)}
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
            required
            value={password}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setPassword(event.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 0.9rem',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              marginTop: '0.35rem',
            }}
          />
        </label>
        <button type="submit" className="btn btn-primary" style={{ color: '#fff' }} disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>
      <p className="text-muted" style={{ marginTop: '1rem' }}>
        New here?{' '}
        <Link to="/register" className="nav-link" style={{ padding: 0 }}>
          Create an account
        </Link>
      </p>
    </div>
  )
}

export default LoginPage

