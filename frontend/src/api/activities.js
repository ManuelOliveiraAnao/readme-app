import { get, post, put, del } from './client'

export const listActivities  = (qs = '')   => get(`/activities?${qs}`)
export const getActivity     = (id)        => get(`/activities/${id}`)
export const createActivity  = (data)      => post('/activities', data)
export const updateActivity  = (id, data)  => put(`/activities/${id}`, data)
export const deleteActivity  = (id)        => del(`/activities/${id}`)
export const enrollActivity  = (id)        => post(`/activities/${id}/enroll`)
export const leaveActivity   = (id)        => del(`/activities/${id}/enroll`)
export const attendActivity  = (id, code)  => post(`/activities/${id}/attend`, { code })
