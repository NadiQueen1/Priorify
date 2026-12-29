import { useState } from 'react'
import { Check, CircleUserRound, Settings2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
export default function ProfilePage() {
  const { user, updateProfile, logout } = useAuth()
  const [name, setName] = useState(user.name || ''), [saved, setSaved] = useState(false), [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  async function save(e) {
    e.preventDefault()
    if (!name.trim() || loading) return
    setLoading(true)
    setSaved(false)
    setError('')
    try {
      await updateProfile({ name: name.trim() })
      setSaved(true)
      setTimeout(() => setSaved(false), 2400)
    } catch (err) {
      setError(err.message || 'Could not save your name. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark')
  function changeTheme(value) { setTheme(value); document.documentElement.dataset.theme = value; localStorage.setItem('theme', value) }
  return <><div className="page-intro"><span className="eyebrow"><i/> ACCOUNT</span><h1>Profile & settings</h1><p>Manage your account and make Priorify feel like yours.</p></div>
    <section className="profile-layout"><form className="card settings-card" onSubmit={save}><div className="settings-heading"><span className="settings-icon"><CircleUserRound/></span><div><h2>Personal details</h2><p>Update how your account appears.</p></div></div><label className="task-field">Full name<input autoComplete="name" value={name} maxLength="80" onChange={e => setName(e.target.value)} required /></label><label className="task-field">Email address<input type="email" value={user.email} readOnly aria-describedby="email-note" /></label><small id="email-note" className="muted-note">Email is managed by your sign in.</small>{error && <p role="alert">{error}</p>}<button className="btn" disabled={loading || !name.trim()}>{loading ? 'Saving…' : saved ? <><Check size={17}/> Saved</> : 'Save changes'}</button></form>
    <section className="card settings-card"><div className="settings-heading"><span className="settings-icon"><Settings2/></span><div><h2>Preferences</h2><p>Choose your display and account options.</p></div></div><label className="task-field">Appearance<select value={theme} onChange={e => changeTheme(e.target.value)}><option value="dark">Dark</option><option value="light">Light</option></select></label><div className="settings-row"><div><b>Password</b><p>Update your sign in credentials.</p></div><a className="btn ghost" href="/forgot-password">Reset password</a></div><div className="settings-row"><div><b>Sign out</b><p>End this session on this device.</p></div><button className="btn ghost" onClick={logout}>Log out</button></div></section></section>
  </>
}
