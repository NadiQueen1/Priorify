import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AuthPage from './pages/AuthPage'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import ResetPage from './pages/ResetPage'
import Guard from './routes/ProtectedRoute'
import './index.css'
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard/*" element={<Guard><Dashboard /></Guard>} />
        <Route path="/login" element={<Guard guest><AuthPage key="login" /></Guard>} />
        <Route path="/register" element={<Guard guest><AuthPage key="register" isRegister /></Guard>} />
        <Route path="/forgot-password" element={<Guard guest><ResetPage /></Guard>} />
        <Route path="*" element={<div className="center"><h1>Page not found</h1><Link to="/">Go to homepage</Link></div>} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
)
