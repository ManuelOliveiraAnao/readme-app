import styles from './Button.module.css'

/**
 * Button
 * Props: variant ("primary"|"secondary"|"danger"|"ghost"), size ("sm"|"md"|"lg"),
 *        loading, disabled, onClick, type, children
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  onClick,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`${styles.btn} ${styles[variant]} ${styles[size]}`}
      disabled={disabled || loading}
      onClick={onClick}
      {...rest}
    >
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : null}
      {children}
    </button>
  )
}
