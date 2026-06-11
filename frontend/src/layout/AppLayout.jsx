import { Outlet } from 'react-router-dom'
import { NavBar } from './NavBar'
import { ToastContainer } from '../components/Toast'
import styles from './AppLayout.module.css'

export function AppLayout() {
  return (
    <div className={styles.shell}>
      <NavBar />
      <main className={styles.main}>
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  )
}
