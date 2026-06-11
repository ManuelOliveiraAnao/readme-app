import styles from './EmptyState.module.css'

/** Props: icon (emoji), title, message, action (ReactNode) */
export function EmptyState({ icon = '📭', title, message, action }) {
  return (
    <div className={styles.empty}>
      <span className={styles.icon} aria-hidden="true">{icon}</span>
      <h3 className={styles.title}>{title}</h3>
      {message && <p className={styles.message}>{message}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  )
}
