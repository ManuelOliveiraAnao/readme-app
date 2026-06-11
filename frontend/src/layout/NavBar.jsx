import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import styles from './NavBar.module.css'

const NAV_ITEMS = [
  { to: '/',         label: 'Home',     icon: '🏠' },
  { to: '/events',   label: 'Events',   icon: '📅' },
  { to: '/map',      label: 'Map',      icon: '🗺️' },
  { to: '/books',    label: 'Books',    icon: '📚' },
  { to: '/exchange', label: 'Exchange', icon: '🔄' },
]

export function NavBar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <>
      <header className={styles.topBar}>
        <NavLink to="/" className={styles.logo}>README</NavLink>
        <nav className={styles.desktopNav}>
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `${styles.link} ${isActive ? styles.active : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {user?.role === 'SYSADMIN' && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `${styles.link} ${isActive ? styles.active : ''}`
              }
            >
              Admin
            </NavLink>
          )}
        </nav>
        <div className={styles.userArea}>
          {user && (
            <>
              <NavLink to={`/profile/${user.userId}`} className={styles.link}>
                {user.username}
              </NavLink>
              <button className={styles.logoutBtn} onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </div>
      </header>

      <nav className={styles.mobileNav}>
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `${styles.tab} ${isActive ? styles.tabActive : ''}`
            }
          >
            <span className={styles.tabIcon}>{item.icon}</span>
            <span className={styles.tabLabel}>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </>
  )
}
