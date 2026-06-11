import { post, del, setToken } from './client'

export async function register(data) {
  return post('/auth/register', data)
}

export async function login(credentials) {
  const result = await post('/auth/login', credentials)
  if (result?.token) setToken(result.token)
  return result
}

export async function logout() {
  try { await del('/auth/logout') } catch (_) { /* best-effort */ }
  setToken(null)
}

export function requestRecovery(email) {
  return post('/auth/recover', { email })
}

export function confirmRecovery(data) {
  return post('/auth/recover/confirm', data)
}
