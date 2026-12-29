import { Component } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AuthPage from './pages/AuthPage'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import ResetPage from './pages/ResetPage'
import Guard from './routes/ProtectedRoute'
import './index.css'
import { supabaseConfigured } from './lib/supabase'

class AppErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) return <main className="center startup-error"><div className="card"><h1>Priorify couldn’t load</h1><p>{this.state.error.message || 'An unexpected app error occurred.'}</p><button className="btn" onClick={() => location.reload()}>Reload app</button></div></main>
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  !supabaseConfigured ? <main className="center startup-error"><div className="card"><h1>Priorify is not connected yet</h1><p>Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your .env file, then restart the app.</p></div></main> : <AppErrorBoundary><BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Guard><Dashboard /></Guard>} />
        <Route path="/dashboard/new" element={<Guard><Dashboard /></Guard>} />
        <Route path="/dashboard/settings" element={<Guard><Dashboard /></Guard>} />
        <Route path="/dashboard/lists/:listId" element={<Guard><Dashboard /></Guard>} />
        <Route path="/login" element={<Guard guest><AuthPage key="login" /></Guard>} />
        <Route path="/register" element={<Guard guest><AuthPage key="register" isRegister /></Guard>} />
        <Route path="/forgot-password" element={<ResetPage key="request" />} />
        <Route path="/reset-password" element={<ResetPage key="reset" reset />} />
        <Route path="*" element={<div className="center"><h1>Page not found</h1><Link to="/">Go to homepage</Link></div>} />
      </Routes>
    </AuthProvider>
  </BrowserRouter></AppErrorBoundary>
)
