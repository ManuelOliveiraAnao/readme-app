const BASE = import.meta.env.VITE_API_BASE ?? '/rest'

let token = localStorage.getItem('token')

export function setToken(t) {
  token = t
  if (t) {
    localStorage.setItem('token', t)
  } else {
    localStorage.removeItem('token')
  }
}

export function getToken() {
  return token
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
    this.name = 'ApiError'
  }
}

export async function request(method, path, body) {
  const headers = {}
  if (body) headers['Content-Type'] = 'application/json'
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (res.status === 401) {
    setToken(null)
    window.location.assign('/login?expired=1')
    return
  }

  if (!res.ok) {
    let message = `HTTP ${res.status}`
    try {
      const err = await res.json()
      message = err.error ?? err.message ?? message
    } catch (_) { /* ignore parse error */ }
    throw new ApiError(res.status, message)
  }

  if (res.status === 204) return null
  return res.json()
}

export const get  = (path)       => request('GET',    path)
export const post = (path, body) => request('POST',   path, body)
export const put  = (path, body) => request('PUT',    path, body)
export const del  = (path)       => request('DELETE', path)
