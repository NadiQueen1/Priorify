import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Home, LayoutGrid, Plus, Pencil, Trash2, LogOut, CalendarDays, Repeat2, BellRing, Columns3, ListChecks, ChartNoAxesCombined, Sun, UserRound, Settings } from 'lucide-react'
import IconButton from '../common/IconButton'

const featureLinks = [
  ['summary', 'Daily summary', Sun],
  ['calendar', 'Calendar', CalendarDays],
  ['recurring', 'Recurring tasks', Repeat2],
  ['reminders', 'Smart reminders', BellRing],
  ['board', 'Kanban board', Columns3],
  ['checklists', 'Subtasks & checklists', ListChecks],
  ['analytics', 'Productivity analytics', ChartNoAxesCombined],
]

export default function Sidebar({ open, close, ws, user, onNew, onRename, onDelete, onLogout }) {
  const location = useLocation()
  const navigate = useNavigate()
  const currentPath = location.pathname
  const featurePath = id => `/dashboard/${id}`
  return <>
    {open && <div className="scrim" onClick={close} />}
    <aside className={open ? 'open' : ''}>
      <b className="logo"><img src="/logo.png" alt="" width="40" height="40" />Priorify</b>
      <Link className="nav" to="/"><Home size={18} /> Home</Link>
      <Link className={`nav ${currentPath === '/dashboard' ? 'on' : ''}`} aria-current={currentPath === '/dashboard' ? 'page' : undefined} to="/dashboard" onClick={close}><LayoutGrid size={18} /> Overview</Link>
      <div className="sidebar-section-title">PRODUCTIVITY</div>
      <nav className="feature-nav" aria-label="Productivity features">
        {featureLinks.map(([id, label, Icon]) => <Link key={id} className={`nav ${currentPath === featurePath(id) ? 'on' : ''}`} aria-current={currentPath === featurePath(id) ? 'page' : undefined} to={featurePath(id)} onClick={close}><Icon size={18} /><span>{label}</span></Link>)}
      </nav>
      <div className="row between sidebar-list-heading"><h3>My lists</h3><IconButton label="New list" icon={Plus} onClick={onNew} /></div>
      <ul>{ws.lists.map(l => <li key={l.id} className={l.id === ws.selected ? 'sel' : ''}>
        <button className={`name ${currentPath === `/dashboard/lists/${l.id}` ? 'on' : ''}`} aria-current={currentPath === `/dashboard/lists/${l.id}` ? 'page' : undefined} onClick={() => { ws.setSelected(l.id); navigate(`/dashboard/lists/${l.id}`); close() }}>
          {l.name}<span>{(ws.tasks[l.id] || []).filter(t => !t.completed).length}</span></button>
        <IconButton label={`Rename ${l.name}`} icon={Pencil} onClick={() => onRename(l)} />
        <IconButton label={`Delete ${l.name}`} icon={Trash2} onClick={() => onDelete(l)} />
      </li>)}</ul>
      <div className="account-links"><Link className={`nav ${currentPath === "/dashboard/profile" ? "on" : ""}`} to="/dashboard/profile" onClick={close}><UserRound size={18}/> Profile</Link><Link className={`nav ${currentPath === "/dashboard/settings" ? "on" : ""}`} to="/dashboard/settings" onClick={close}><Settings size={18}/> Settings</Link></div><div className="profile"><span>{user.name || user.email}</span><IconButton label="Log out" icon={LogOut} onClick={onLogout} /></div>
    </aside>
  </>
}
