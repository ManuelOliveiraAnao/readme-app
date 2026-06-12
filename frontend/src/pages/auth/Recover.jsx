import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Input } from '../../components/Input'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { scorePassword } from '../../util/password'
import styles from './Recover.module.css'

export function Recover() {
  const [stage, setStage] = useState('request') // 'request' | 'confirm' | 'done'
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const strength = scorePassword(newPassword)

  async function handleRequest(e) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      // Fake recovery with VITE_FAKE_AUTH
      if (import.meta.env.VITE_FAKE_AUTH) {
        setStage('confirm')
        setError(null)
        setSubmitting(false)
        return
      }

      // Real path: await requestRecovery(email)
      // setStage('confirm')
    } catch (err) {
      setError('Could not send recovery code.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleConfirm(e) {
    e.preventDefault()
    if (!strength.strong) {
      setError('Password not strong enough.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      // Fake recovery with VITE_FAKE_AUTH
      if (import.meta.env.VITE_FAKE_AUTH) {
        setStage('done')
        return
      }

      // Real path: await confirmRecovery({ email, code, newPassword })
      // setStage('done')
    } catch (err) {
      setError('Invalid or expired code.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Reset Password</h1>
          <p className={styles.subtitle}>Recover your account</p>
        </div>

        {stage === 'request' && (
          <form onSubmit={handleRequest} className={styles.form}>
            {error && <div className={styles.error}>{error}</div>}
            <p className={styles.help}>Enter your email address and we&apos;ll send you a recovery code.</p>
            <Input
              id="email"
              label="Email address"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="alice@example.com"
              required
              disabled={submitting}
              autoComplete="email"
              autoFocus
            />
            <Button type="submit" loading={submitting} disabled={submitting} className={styles.submitBtn}>
              Send recovery code
            </Button>
          </form>
        )}

        {stage === 'confirm' && (
          <form onSubmit={handleConfirm} className={styles.form}>
            {error && <div className={styles.error}>{error}</div>}
            <p className={styles.help}>Check your email for the recovery code.</p>
            <Input
              id="code"
              label="Recovery code"
              type="text"
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="ABC123"
              required
              disabled={submitting}
              autoComplete="off"
              autoFocus
            />
            <Input
              id="newPassword"
              label="New password"
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="••••••••"
              required
              disabled={submitting}
              autoComplete="new-password"
            />

            {newPassword && (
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

            <Button
              type="submit"
              loading={submitting}
              disabled={submitting || !strength.strong}
              className={styles.submitBtn}
            >
              Reset password
            </Button>
          </form>
        )}

        {stage === 'done' && (
          <div className={styles.successContainer}>
            <div className={styles.successIcon}>✓</div>
            <h2 className={styles.successTitle}>Password reset successfully</h2>
            <p className={styles.successText}>Your password has been updated. You can now log in with your new password.</p>
            <Link to="/login" className={styles.successLink}>
              <Button className={styles.submitBtn}>Back to login</Button>
            </Link>
          </div>
        )}

        {stage !== 'done' && (
          <div className={styles.footer}>
            <p>
              Remember your password? <Link to="/login" className={styles.link}>Log in</Link>
            </p>
          </div>
        )}
      </Card>
    </div>
  )
}
