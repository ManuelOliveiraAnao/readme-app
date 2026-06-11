import { describe, it, expect, beforeEach } from 'vitest'
import { ApiError, setToken } from './client'

describe('ApiError', () => {
  it('stores status and message', () => {
    const err = new ApiError(404, 'Not found')
    expect(err.status).toBe(404)
    expect(err.message).toBe('Not found')
    expect(err.name).toBe('ApiError')
  })

  it('is an instance of Error', () => {
    const err = new ApiError(500, 'Server error')
    expect(err instanceof Error).toBe(true)
    expect(err instanceof ApiError).toBe(true)
  })
})

describe('setToken', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('stores token in localStorage', () => {
    setToken('abc123')
    expect(localStorage.getItem('token')).toBe('abc123')
  })

  it('removes token when null passed', () => {
    localStorage.setItem('token', 'existing')
    setToken(null)
    expect(localStorage.getItem('token')).toBeNull()
  })
})
