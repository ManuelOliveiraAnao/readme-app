import { useState } from 'react'
import styles from './StarRating.module.css'

/**
 * StarRating
 * Props: value (0-5), onChange (omit for display-only), size ("sm"|"md"|"lg")
 */
export function StarRating({ value = 0, onChange, size = 'md' }) {
  const [hovered, setHovered] = useState(null)
  const isInteractive = Boolean(onChange)
  const display = hovered ?? value

  return (
    <div
      className={`${styles.stars} ${styles[size]} ${isInteractive ? styles.interactive : ''}`}
      aria-label={`Rating: ${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          className={`${styles.star} ${n <= display ? styles.filled : ''}`}
          onClick={isInteractive ? () => onChange(n) : undefined}
          onMouseEnter={isInteractive ? () => setHovered(n) : undefined}
          onMouseLeave={isInteractive ? () => setHovered(null) : undefined}
          aria-hidden="true"
        >
          ★
        </span>
      ))}
    </div>
  )
}
