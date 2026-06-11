import styles from './UserBadge.module.css'

/**
 * UserBadge
 * Props: user ({ username, role, avatarConfig? }), size ("sm"|"md"|"lg"), showRole (bool)
 */
export function UserBadge({ user, size = 'md', showRole = false }) {
  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : '??'

  return (
    <div className={`${styles.badge} ${styles[size]}`}>
      <div className={styles.avatar} aria-hidden="true">{initials}</div>
      <div className={styles.info}>
        <span className={styles.name}>{user?.username ?? 'Unknown'}</span>
        {showRole && user?.role && (
          <span className={`${styles.role} ${styles[user.role.toLowerCase()]}`}>
            {user.role.replace('_', ' ')}
          </span>
        )}
      </div>
    </div>
  )
}
