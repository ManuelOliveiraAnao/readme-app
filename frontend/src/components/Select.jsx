import styles from './Select.module.css'

/**
 * Select
 * Props: label, id, error, options ([{value, label}]), value, onChange, required
 */
export function Select({ label, id, error, options = [], ...props }) {
  return (
    <div className={styles.field}>
      {label && <label htmlFor={id} className={styles.label}>{label}</label>}
      <select
        id={id}
        className={`${styles.select} ${error ? styles.selectError : ''}`}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <span className={styles.error} role="alert">{error}</span>}
    </div>
  )
}
