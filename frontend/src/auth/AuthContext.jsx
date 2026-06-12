import { createContext, useContext, useState, useEffect } from 'react'
import * as authApi from '../api/auth'
import { setToken } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('readme_user')
    if (saved) {
      try { setUser(JSON.parse(saved)) } catch (_) { /* corrupt data */ }
    }
    setLoading(false)
  }, [])

  async function login(credentials) {
    // Fake auth for testing without a backend (use VITE_FAKE_AUTH=1)
    if (import.meta.env.VITE_FAKE_AUTH) {
      const role = credentials.username === 'admin' ? 'SYSADMIN' : 'END_USER'
      const userData = {
        userId:   'u-' + credentials.username,
        username: credentials.username,
        role,
      }
      setUser(userData)
      setToken('fake-token-' + credentials.username)
      localStorage.setItem('readme_user', JSON.stringify(userData))
      return userData
    }

    const result = await authApi.login(credentials)
    const userData = {
      userId:   result.userId,
      username: result.username,
      role:     result.role,
    }
    setUser(userData)
    localStorage.setItem('readme_user', JSON.stringify(userData))
    return userData
  }

  async function logout() {
    await authApi.logout()
    setUser(null)
    localStorage.removeItem('readme_user')
  }

  function updateUserLocally(patch) {
    setUser(prev => {
      const next = { ...prev, ...patch }
      localStorage.setItem('readme_user', JSON.stringify(next))
      return next
    })
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUserLocally }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
