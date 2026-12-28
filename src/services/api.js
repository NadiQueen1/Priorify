import axios from 'axios'
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL, withCredentials: true, withXSRFToken: true, timeout: 15000 })
api.interceptors.response.use(r => {
  // A web page instead of data means the API address is wrong
  if (typeof r.data === 'string' && r.data.trimStart().startsWith('<'))
    return Promise.reject(new Error('Cannot find the backend. Check VITE_API_URL in your .env file, then restart the app.'))
  return r.data?.data ?? r.data
}, err => {
  const url = err.config?.url || ''
  if (err.response?.status === 401 && !url.startsWith('/api/auth')) window.dispatchEvent(new Event('session-expired'))
  const message = err.response ? err.response.data?.message || 'The request failed. Try again.' : 'Cannot reach the server. Check your connection.'
  return Promise.reject(Object.assign(new Error(message), { status: err.response?.status }))
})
export default api
