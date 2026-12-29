import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react'
import { resetPassword } from '../services/authService'
export default function ResetPage({ reset = false }) {
  const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [sent, setSent] = useState(false), [error, setError] = useState(''), [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault(); setError('')
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter a valid email address.')
    if (reset && password.length < 8) return setError('Use at least 8 characters for your new password.')
    setBusy(true)
    try { await resetPassword({ email: email.trim(), password: reset ? password : undefined }); setSent(true) }
    catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  return <main className="auth"><form className="auth-card" onSubmit={submit} noValidate>
    <Link className="logo" to="/login"><img src="/logo.png" alt="" />Priorify</Link>
    <div className="auth-mark"><KeyRound /></div><h1>{sent ? (reset ? 'Password updated' : 'Check your inbox') : (reset ? 'Choose a new password' : 'Reset your password')}</h1>
    <p>{sent ? (reset ? 'Your password has been changed. Sign in with your new password.' : `If an account exists for ${email}, password reset instructions are on the way.`) : reset ? 'Set a strong password to get back to your tasks.' : 'Enter your account email and we’ll send reset instructions.'}</p>
    {!sent && <><label>Email address<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>{reset && <label>New password<input type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} /></label>}{error && <p className="error" role="alert">{error}</p>}<button className="btn" disabled={busy}>{busy ? 'Please wait…' : reset ? 'Save new password' : 'Send reset link'}</button></>}
    {sent && <CheckCircle2 className="success-icon" aria-hidden="true" />}{!reset && !sent && <Link className="link" to="/reset-password">Continue to choose a new password <span aria-hidden="true">→</span></Link>}<Link className="link" to="/login"><ArrowLeft size={16} /> Back to sign in</Link>
  </form></main>
}
