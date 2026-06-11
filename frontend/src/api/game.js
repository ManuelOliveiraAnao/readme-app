import { get, post, put } from './client'

export const getWallet    = ()       => get('/game/wallet')
export const getShop      = ()       => get('/game/shop')
export const buyItem      = (itemId) => post(`/game/shop/${itemId}/buy`)
export const updateAvatar = (config) => put('/game/avatar', config)
