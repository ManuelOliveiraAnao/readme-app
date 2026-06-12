import { useState } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Input } from '../../components/Input'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { scorePassword } from '../../util/password'
import styles from './Register.module.css'

export function Register() {
  const { user, login, logout } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phoneNumber: '',
    dateOfBirth: '',
    profileVisibility: 'PUBLIC',
    addressLine1: '',
    city: '',
    zip: '',
    country: '',
  })
  const [showAddress, setShowAddress] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  if (user) return <Navigate to="/" replace />

  const strength = scorePassword(form.password)
  const passwordsMatch = form.password && form.password === form.confirmPassword
  const requiredFilled = form.username && form.email && form.password && form.fullName && form.phoneNumber && form.dateOfBirth

  const canSubmit = strength.strong && passwordsMatch && requiredFilled && !submitting

  function handleChange(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return

    setSubmitting(true)
    setError(null)

    try {
      const { confirmPassword, ...payload } = form

      // Fake register with VITE_FAKE_AUTH
      if (import.meta.env.VITE_FAKE_AUTH) {
        const role = 'END_USER'
        const userData = {
          userId: 'u-' + form.username,
          username: form.username,
          role,
        }
        // Auto-login after fake register
        await login({ username: form.username, password: form.password })
        navigate('/', { replace: true })
        return
      }

      // Real register path (once backend exists)
      // await register(payload)
      // await login({ username: form.username, password: form.password })
      // navigate('/', { replace: true })
    } catch (err) {
      const msg = err.status === 409
        ? 'Username or email already taken.'
        : 'Registration failed.'
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>Join the README community</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.error}>{error}</div>}

          <div className={styles.row}>
            <Input
              id="username"
              label="Username"
              type="text"
              value={form.username}
              onChange={e => handleChange('username', e.target.value)}
              placeholder="alice"
              required
              disabled={submitting}
              autoComplete="username"
              autoFocus
            />
            <Input
              id="email"
              label="Email"
              type="email"
              value={form.email}
              onChange={e => handleChange('email', e.target.value)}
              placeholder="alice@example.com"
              required
              disabled={submitting}
              autoComplete="email"
            />
          </div>

          <Input
            id="fullName"
            label="Full name"
            type="text"
            value={form.fullName}
            onChange={e => handleChange('fullName', e.target.value)}
            placeholder="Alice Smith"
            required
            disabled={submitting}
            autoComplete="name"
          />

          <div className={styles.row}>
            <Input
              id="phoneNumber"
              label="Phone number"
              type="tel"
              value={form.phoneNumber}
              onChange={e => handleChange('phoneNumber', e.target.value)}
              placeholder="+351 91 234 5678"
              required
              disabled={submitting}
              autoComplete="tel"
            />
            <Input
              id="dateOfBirth"
              label="Date of birth"
              type="date"
              value={form.dateOfBirth}
              onChange={e => handleChange('dateOfBirth', e.target.value)}
              required
              disabled={submitting}
            />
          </div>

          <Input
            id="password"
            label="Password"
            type="password"
            value={form.password}
            onChange={e => handleChange('password', e.target.value)}
            placeholder="••••••••"
            required
            disabled={submitting}
            autoComplete="new-password"
          />

          {form.password && (
            <div className={styles.strengthContainer}>
              <div className={styles.strengthLabel}>
                Password strength: <strong>{strength.label}</strong>
              </div>
              <div className={styles.strengthBar}>
                {[1, 2, 3, 4, 5].map(i => (
                  <div
                    key={i}
                    className={`${styles.segment} ${i <= strength.score ? styles[strength.label] : ''}`}
                  />
                ))}
              </div>
            </div>
          )}

          <Input
            id="confirmPassword"
            label="Confirm password"
            type="password"
            value={form.confirmPassword}
            onChange={e => handleChange('confirmPassword', e.target.value)}
            placeholder="••••••••"
            required
            disabled={submitting}
            error={form.confirmPassword && !passwordsMatch ? 'Passwords do not match' : null}
            autoComplete="new-password"
          />

          <div className={styles.visibilityGroup}>
            <label className={styles.visibilityLabel}>Profile visibility</label>
            <div className={styles.radioGroup}>
              <label className={styles.radio}>
                <input
                  type="radio"
                  name="visibility"
                  value="PUBLIC"
                  checked={form.profileVisibility === 'PUBLIC'}
                  onChange={e => handleChange('profileVisibility', e.target.value)}
                  disabled={submitting}
                />
                <span>Public</span>
              </label>
              <label className={styles.radio}>
                <input
                  type="radio"
                  name="visibility"
                  value="PRIVATE"
                  checked={form.profileVisibility === 'PRIVATE'}
                  onChange={e => handleChange('profileVisibility', e.target.value)}
                  disabled={submitting}
                />
                <span>Private</span>
              </label>
            </div>
          </div>

          <details className={styles.addressDetails}>
            <summary onClick={() => setShowAddress(!showAddress)}>Address (optional)</summary>
            {showAddress && (
              <div className={styles.addressFields}>
                <Input
                  id="addressLine1"
                  label="Address line 1"
                  type="text"
                  value={form.addressLine1}
                  onChange={e => handleChange('addressLine1', e.target.value)}
                  placeholder="123 Main St"
                  disabled={submitting}
                />
                <div className={styles.row}>
                  <Input
                    id="city"
                    label="City"
                    type="text"
                    value={form.city}
                    onChange={e => handleChange('city', e.target.value)}
                    placeholder="Lisbon"
                    disabled={submitting}
                  />
                  <Input
                    id="zip"
                    label="ZIP code"
                    type="text"
                    value={form.zip}
                    onChange={e => handleChange('zip', e.target.value)}
                    placeholder="1000-000"
                    disabled={submitting}
                  />
                </div>
                <Input
                  id="country"
                  label="Country"
                  type="text"
                  value={form.country}
                  onChange={e => handleChange('country', e.target.value)}
                  placeholder="Portugal"
                  disabled={submitting}
                />
              </div>
            )}
          </details>

          <Button
            type="submit"
            loading={submitting}
            disabled={!canSubmit}
            className={styles.submitBtn}
          >
            Create account
          </Button>
        </form>

        <div className={styles.footer}>
          <p>Already have an account? <Link to="/login" className={styles.link}>Log in</Link></p>
        </div>
      </Card>
    </div>
  )
}
