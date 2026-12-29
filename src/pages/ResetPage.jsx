import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react'
import { resetPassword } from '../services/authService'
import { useAuth } from '../context/AuthContext'

export default function ResetPage({ reset = false }) {
  const { user, loading, logout } = useAuth()
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [sent, setSent] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault(); setError('')
    const address = user?.email || email.trim()
    if (!reset && !/^\S+@\S+\.\S+$/.test(address)) return setError('Enter a valid email address.')
    if (reset && !user) return setError('Open the password recovery link from your email.')
    if (reset && password.length < 8) return setError('Use at least 8 characters for your new password.')
    setBusy(true)
    try {
      // A password change uses the authenticated account, never an address entered into a form.
      await resetPassword(reset ? { password } : { email: address })
      setSent(true)
      if (reset) await logout()
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }

  if (loading) return <p className="center">Checking your session…</p>
  const invalidLink = reset && !user && !sent
  return <main className="auth"><form className="auth-card" onSubmit={submit} noValidate>
    <Link className="logo" to="/login"><img src="/logo.png" alt="" />Priorify</Link>
    <div className="auth-mark"><KeyRound /></div><h1>{sent ? (reset ? 'Password updated' : 'Check your inbox') : (reset ? 'Choose a new password' : 'Reset your password')}</h1>
    <p>{sent ? (reset ? 'Your password has been changed. Sign in with your new password.' : 'If an account exists for that address, password reset instructions are on the way.') : invalidLink ? 'Open a valid recovery link from your email.' : reset ? 'Set a new password for ' + user.email + '.' : 'Enter your account email and we’ll send reset instructions.'}</p>
    {!sent && !invalidLink && <>{!reset && <label>Email address<input type="email" autoComplete="email" required value={user?.email || email} readOnly={!!user} onChange={e => setEmail(e.target.value)} /></label>}{reset && <label>New password<input type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} /></label>}<button className="btn" disabled={busy}>{busy ? 'Please wait…' : reset ? 'Save new password' : 'Send reset link'}</button></>}
    {error && <p className="error" role="alert">{error}</p>}
    {invalidLink && <Link className="link" to="/forgot-password">Request a new recovery link</Link>}
    {sent && <CheckCircle2 className="success-icon" aria-hidden="true" />}
    <Link className="link" to={user ? '/dashboard/settings' : '/login'}><ArrowLeft size={16} /> {user ? 'Back to settings' : 'Back to sign in'}</Link>
  </form></main>
}
