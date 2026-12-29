import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Home, LayoutGrid, Plus, Pencil, Trash2, LogOut, UserRound, CirclePlus } from 'lucide-react'
import IconButton from '../common/IconButton'

export default function Sidebar({ open, close, ws, user, onNew, onRename, onDelete, onLogout }) {
  const location = useLocation()
  const navigate = useNavigate()
  const listPath = location.pathname
  return <>
    {open && <div className="scrim" onClick={close} />}
    <aside className={open ? 'open' : ''}>
      <b className="logo"><img src="/logo.png" alt="" width="40" height="40" />Priorify</b>
      <Link className="nav" to="/"><Home size={18} /> Home</Link>
      <Link className={`nav ${listPath === '/dashboard' ? 'on' : ''}`} to="/dashboard" onClick={close}><LayoutGrid size={18} /> Overview</Link>
      <Link className={`nav ${listPath === '/dashboard/new' ? 'on' : ''}`} to="/dashboard/new" onClick={close}><CirclePlus size={18} /> Create task</Link>
      <Link className={`nav ${listPath === '/dashboard/settings' ? 'on' : ''}`} to="/dashboard/settings" onClick={close}><UserRound size={18} /> Profile & settings</Link>
      <div className="row between sidebar-list-heading"><h3>My lists</h3><IconButton label="New list" icon={Plus} onClick={onNew} /></div>
      <ul>{ws.lists.map(list => {
        const path = `/dashboard/lists/${list.id}`
        return <li key={list.id} className={listPath === path ? 'sel' : ''}>
          <button className="name" aria-current={listPath === path ? 'page' : undefined} onClick={() => { ws.setSelected(list.id); navigate(path); close() }}>
            {list.name}<span>{(ws.tasks[list.id] || []).filter(task => !task.completed).length}</span>
          </button>
          <IconButton label={`Rename ${list.name}`} icon={Pencil} onClick={() => onRename(list)} />
          <IconButton label={`Delete ${list.name}`} icon={Trash2} onClick={() => onDelete(list)} />
        </li>
      })}</ul>
      <div className="profile"><span>{user.name || user.email}</span><IconButton label="Log out" icon={LogOut} onClick={onLogout} /></div>
    </aside>
    <nav className="mobile-nav" aria-label="Main navigation">
      <Link to="/dashboard" className={listPath === '/dashboard' ? 'active' : ''}><LayoutGrid/><span>Home</span></Link>
      <Link to="/dashboard/new" className={listPath === '/dashboard/new' ? 'active' : ''}><CirclePlus/><span>New task</span></Link>
      <Link to="/dashboard/settings" className={listPath === '/dashboard/settings' ? 'active' : ''}><UserRound/><span>Profile</span></Link>
    </nav>
  </>
}
