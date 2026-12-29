import api from './api'
export const me = () => api.get('/api/auth/me')
export const login = body => api.post('/api/auth/login', body)
export const register = body => api.post('/api/auth/register', body)
export const logout = () => api.post('/api/auth/logout')
export const resetPassword = body => api.post('/api/auth/reset-password', body)
