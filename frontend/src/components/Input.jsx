import styles from './Input.module.css'

/**
 * Input
 * Props: label, id, error, hint, type, value, onChange, placeholder, required, disabled
 */
export function Input({ label, id, error, hint, ...props }) {
  return (
    <div className={styles.field}>
      {label && <label htmlFor={id} className={styles.label}>{label}</label>}
      <input
        id={id}
        className={`${styles.input} ${error ? styles.inputError : ''}`}
        {...props}
      />
      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && <span className={styles.error} role="alert">{error}</span>}
    </div>
  )
}
