import { get, put } from './client'

export const getUser    = (id)        => get(`/users/${id}`)
export const updateUser = (id, data)  => put(`/users/${id}`, data)
export const setRole    = (id, role)  => put(`/users/${id}/role`,  { role })
export const setState   = (id, state) => put(`/users/${id}/state`, { state })
export const listUsers  = (qs = '')   => get(`/users?${qs}`)
