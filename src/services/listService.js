import api from './api'
export const all = () => api.get('/api/lists')
export const create = name => api.post('/api/lists', { name })
export const rename = (id, name) => api.patch(`/api/lists/${id}`, { name })
export const remove = id => api.delete(`/api/lists/${id}`)
