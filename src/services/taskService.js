import api from './api'
export const all = listId => api.get(`/api/lists/${listId}/items`)
export const create = (listId, task) => api.post(`/api/lists/${listId}/items`, task)
export const update = (id, body) => api.patch(`/api/items/${id}`, body)
export const remove = id => api.delete(`/api/items/${id}`)
