import { useAuth } from './AuthContext'
import styles from './RequireRole.module.css'

export function RequireRole({ role, children }) {
  const { user } = useAuth()

  if (!user || user.role !== role) {
    return (
      <div className={styles.forbidden}>
        <h1>403</h1>
        <p>You don&apos;t have permission to view this page.</p>
        <p className={styles.detail}>
          Required role: <code>{role}</code>. Your role: <code>{user?.role ?? 'none'}</code>.
        </p>
      </div>
    )
  }

  return children
}
