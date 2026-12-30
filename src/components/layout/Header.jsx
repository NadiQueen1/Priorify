import { useEffect, useState } from 'react'
import { Bell, Menu, Sun, Moon, Plus } from 'lucide-react'
import IconButton from '../common/IconButton'
import { Link } from 'react-router-dom'
export default function Header({ user, openMenu, onLogout, notificationPermission, onEnableNotifications }) {
  const name = user.name || user.email
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') || document.documentElement.dataset.theme || 'dark' }
    catch { return document.documentElement.dataset.theme || 'dark' }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* preference only */ }
  }, [theme])
  return <header>
    <button className="icon menu" aria-label="Toggle menu" onClick={openMenu}><Menu /></button>
    <div><p className="hello">Welcome back{user.name ? `, ${user.name.split(' ')[0]}` : ''}</p><h1>Dashboard</h1></div>
    <time>{new Date().toLocaleDateString(undefined, { dateStyle: 'full' })}</time>
    <Link className="btn header-cta" to="/dashboard/new-task"><Plus size={16}/> New task</Link>
    {notificationPermission !== 'unsupported' && <button type="button" className="icon"
      aria-label={notificationPermission === 'granted' ? 'Browser reminders enabled' : notificationPermission === 'denied' ? 'Browser reminders blocked in browser settings' : 'Enable browser reminders'}
      title={notificationPermission === 'granted' ? 'Browser reminders enabled' : notificationPermission === 'denied' ? 'Allow notifications in your browser settings' : 'Enable browser reminders'}
      aria-pressed={notificationPermission === 'granted'}
      disabled={notificationPermission !== 'default'}
      onClick={onEnableNotifications}><Bell size={18} /></button>}
    <IconButton label={theme === 'dark' ? 'Use light mode' : 'Use dark mode'} icon={theme === 'dark' ? Sun : Moon} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
    <details className="account"><summary aria-label="Account menu">{name[0].toUpperCase()}</summary>
      <div className="card"><b>{name}</b>{user.name && <span>{user.email}</span>}<button className="link" onClick={onLogout}>Log out</button></div>
    </details>
  </header>
}
