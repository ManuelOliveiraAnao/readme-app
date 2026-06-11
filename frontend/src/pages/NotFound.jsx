import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="page" style={{ textAlign: 'center', padding: 'var(--space-6)' }}>
      <h1 style={{ fontSize: 'var(--text-2xl)', color: 'var(--color-primary)' }}>404</h1>
      <p>Page not found.</p>
      <Link to="/">Go home</Link>
    </div>
  )
}
