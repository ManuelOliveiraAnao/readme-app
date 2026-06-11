import { get, post, put, del } from './client'

export const listListings   = (qs = '')   => get(`/exchanges/listings?${qs}`)
export const getListing     = (id)        => get(`/exchanges/listings/${id}`)
export const createListing  = (data)      => post('/exchanges/listings', data)
export const deleteListing  = (id)        => del(`/exchanges/listings/${id}`)

export const listOffers     = (qs = '')   => get(`/exchanges/offers?${qs}`)
export const createOffer    = (data)      => post('/exchanges/offers', data)
export const acceptOffer    = (id, data)  => put(`/exchanges/offers/${id}/accept`, data)
export const declineOffer   = (id)        => put(`/exchanges/offers/${id}/decline`)
export const completeOffer  = (id)        => put(`/exchanges/offers/${id}/complete`)
