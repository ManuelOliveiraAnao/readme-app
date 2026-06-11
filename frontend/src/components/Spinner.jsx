import styles from './Spinner.module.css'

/** Props: size ("sm"|"md"|"lg"), label */
export function Spinner({ size = 'md', label = 'Loading…' }) {
  return (
    <div className={`${styles.wrapper} ${styles[size]}`} role="status">
      <div className={styles.ring} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  )
}
