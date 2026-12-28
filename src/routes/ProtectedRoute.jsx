import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
export default function Guard({ guest, children }) {
  const { user, loading, error } = useAuth()
  if (loading) return <p className="center">Checking your session…</p>
  if (error && !user) return <div className="center"><p>{error}</p><button className="btn" onClick={() => location.reload()}>Try again</button></div>
  if (guest) return user ? <Navigate to="/dashboard" replace /> : children
  return user ? children : <Navigate to="/login" replace />
}
