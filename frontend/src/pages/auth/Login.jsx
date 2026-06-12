import { useState } from 'react'
import { useNavigate, useSearchParams, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Input } from '../../components/Input'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import styles from './Login.module.css'

export function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const from = params.get('from') ?? '/'
  const expired = params.get('expired')

  // Already logged in — redirect home
  if (user) return <Navigate to="/" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login({ username, password })
      navigate(from, { replace: true })
    } catch (err) {
      const msg = err.status === 403 ? 'Account suspended.' : 'Invalid username or password.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>README</h1>
          <p className={styles.subtitle}>Book Community</p>
        </div>

        {expired && (
          <div className={styles.banner}>
            Your session expired. Please log in again.
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            id="username"
            label="Username"
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="alice"
            required
            disabled={submitting}
            autoComplete="username"
            autoFocus
          />

          <Input
            id="password"
            label="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            disabled={submitting}
            autoComplete="current-password"
          />

          {error && <div className={styles.error}>{error}</div>}

          <Button
            type="submit"
            loading={submitting}
            disabled={submitting}
            className={styles.submitBtn}
          >
            Log in
          </Button>
        </form>

        <div className={styles.links}>
          <p>
            Don&apos;t have an account?{' '}
            <Link to="/register" className={styles.link}>Create one</Link>
          </p>
          <p>
            <Link to="/recover" className={styles.link}>Forgot password?</Link>
          </p>
        </div>
      </Card>
    </div>
  )
}
