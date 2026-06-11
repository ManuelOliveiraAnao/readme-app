import { get, post, put } from './client'

export const lookupBook     = (isbn)       => get(`/books/lookup/${isbn}`)
export const getBookReviews = (isbn)       => get(`/books/${isbn}/reviews`)
export const postReview     = (isbn, data) => post(`/books/${isbn}/reviews`, data)

export const getReadList    = ()           => get('/books/read')
export const addToReadList  = (data)       => post('/books/read', data)
export const rateBook       = (isbn, data) => put(`/books/read/${isbn}/rating`, data)
