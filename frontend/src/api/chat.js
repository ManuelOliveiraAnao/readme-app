import { post, del } from './client'

export const postMessage   = (activityId, data)          => post(`/chat/${activityId}`, data)
export const deleteMessage = (activityId, msgId)         => del(`/chat/${activityId}/${msgId}`)
