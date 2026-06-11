import { Button } from './Button'
import styles from './ConfirmDialog.module.css'

/**
 * ConfirmDialog — modal for destructive actions.
 * Props: open, title, message, confirmLabel, onConfirm, onCancel, danger
 */
export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel, danger = false }) {
  if (!open) return null
  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="dlg-title">
      <div className={styles.dialog}>
        <h2 id="dlg-title" className={styles.title}>{title}</h2>
        {message && <p className={styles.message}>{message}</p>}
        <div className={styles.actions}>
          <Button variant="ghost" onClick={onCancel}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  )
}
