import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import IconButton from '../common/IconButton'
export default function TaskPanel({ list, items, busy, onAdd, onToggle, onEdit, onDelete }) {
  const [title, setTitle] = useState(''), [filter, setFilter] = useState('All')
  const open = items.filter(t => !t.completed).length
  const shown = items.filter(x => filter === 'All' || (filter === 'Done') === !!x.completed)
  async function submit(e) {
    e.preventDefault()
    const value = title.trim()
    if (value && await onAdd(value)) setTitle('')
  }
  return <>
    <div className="row between"><h2>{list.name}</h2><span>{open} open</span></div>
    <progress aria-label="List progress" max={items.length || 1} value={items.length - open} />
    <form className="row" onSubmit={submit}>
      <input aria-label="New task" placeholder="What needs doing?" maxLength={200} value={title} onChange={e => setTitle(e.target.value)} />
      <button className="btn" disabled={busy.add || !title.trim()}>Add task</button>
    </form>
    <div className="filters" role="group" aria-label="Filter tasks">{['All', 'Open', 'Done'].map(f =>
      <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}</div>
    {!!items.length && !shown.length && <p className="empty">No {filter.toLowerCase()} tasks.</p>}
    {!items.length && <p className="empty">This list has no tasks. Add one above.</p>}
    <ul>{shown.map(t => <li key={t.id} className={t.completed ? 'task done' : 'task'}>
      <label><input type="checkbox" checked={!!t.completed} disabled={busy[`t${t.id}`]} onChange={() => onToggle(t)} /><span>{t.title}</span></label>
      <IconButton label="Edit task" icon={Pencil} onClick={() => onEdit(t)} />
      <IconButton label="Delete task" icon={Trash2} onClick={() => onDelete(t)} />
    </li>)}</ul>
  </>
}
