import styles from './Card.module.css'

/**
 * Card
 * Props: children, className, onClick (makes it interactive/clickable)
 * Subcomponents: Card.Header, Card.Body, Card.Footer
 */
export function Card({ children, className = '', onClick }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      className={`${styles.card} ${onClick ? styles.clickable : ''} ${className}`}
      onClick={onClick}
    >
      {children}
    </Tag>
  )
}

Card.Header = function CardHeader({ children }) {
  return <div className={styles.header}>{children}</div>
}
Card.Body = function CardBody({ children }) {
  return <div className={styles.body}>{children}</div>
}
Card.Footer = function CardFooter({ children }) {
  return <div className={styles.footer}>{children}</div>
}
