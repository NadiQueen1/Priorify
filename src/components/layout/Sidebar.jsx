import { Link } from 'react-router-dom'
import { Home, LayoutGrid, Plus, Pencil, Trash2, LogOut } from 'lucide-react'
import IconButton from '../common/IconButton'
export default function Sidebar({ open, close, ws, user, onNew, onRename, onDelete, onLogout }) {
  return <>
    {open && <div className="scrim" onClick={close} />}
    <aside className={open ? 'open' : ''}>
      <b className="logo"><img src="/logo.png" alt="" width="40" height="40" />Priorify</b>
      <Link className="nav" to="/"><Home size={18} /> Home</Link>
      <button className="nav on" onClick={close}><LayoutGrid size={18} /> Dashboard</button>
      <div className="row between"><h3>My lists</h3><IconButton label="New list" icon={Plus} onClick={onNew} /></div>
      <ul>{ws.lists.map(l => <li key={l.id} className={l.id === ws.selected ? 'sel' : ''}>
        <button className="name" aria-current={l.id === ws.selected} onClick={() => { ws.setSelected(l.id); close() }}>
          {l.name}<span>{(ws.tasks[l.id] || []).filter(t => !t.completed).length}</span></button>
        <IconButton label={`Rename ${l.name}`} icon={Pencil} onClick={() => onRename(l)} />
        <IconButton label={`Delete ${l.name}`} icon={Trash2} onClick={() => onDelete(l)} />
      </li>)}</ul>
      <div className="profile"><span>{user.name || user.email}</span><IconButton label="Log out" icon={LogOut} onClick={onLogout} /></div>
    </aside>
  </>
}
