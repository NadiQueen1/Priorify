import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import IconButton from '../common/IconButton'
import { dueStatus, filterAndSortTasks, formatDueDate, normalizePriority, priorities } from '../../utils/tasks'
export default function TaskPanel({ list, items, busy, onAdd, onToggle, onEdit, onDelete }) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('medium')
  const [filter, setFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [dueFilter, setDueFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('due')
  const open = items.filter(t => !t.completed).length
  const shown = filterAndSortTasks(items, {
    status: filter,
    priority: priorityFilter,
    due: dueFilter,
    query,
    sort,
  })
  async function submit(e) {
    e.preventDefault()
    const value = title.trim()
    if (value && await onAdd({ title: value, dueDate: dueDate || null, priority })) {
      setTitle('')
      setDueDate('')
      setPriority('medium')
      setFilter('All')
      setPriorityFilter('All')
      setDueFilter('All')
      setQuery('')
    }
  }
  return <>
    <div className="row between"><h2>{list.name}</h2><span>{open} open</span></div>
    <progress aria-label="List progress" max={items.length || 1} value={items.length - open} />
    <form className="task-form" onSubmit={submit}>
      <label className="task-field task-title">Task
        <input aria-label="New task" placeholder="What needs doing?" maxLength={200} value={title} onChange={e => setTitle(e.target.value)} />
      </label>
      <label className="task-field">Due date
        <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
      </label>
      <label className="task-field">Priority
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          {priorities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
        </select>
      </label>
      <button className="btn" disabled={busy.add || !title.trim()}>Add task</button>
    </form>
    <div className="task-controls">
      <label className="task-field task-search">Search tasks
        <input type="search" value={query} placeholder="Find a task" onChange={e => setQuery(e.target.value)} />
      </label>
      <div className="filters" role="group" aria-label="Filter tasks">{['All', 'Open', 'Done'].map(f =>
        <button key={f} aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>)}</div>
      <label className="task-field">Priority filter
        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
          <option value="All">All priorities</option>
          {priorities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
        </select>
      </label>
      <label className="task-field">Due date filter
        <select value={dueFilter} onChange={e => setDueFilter(e.target.value)}>
          <option value="All">All due dates</option>
          <option value="overdue">Overdue</option>
          <option value="today">Due today</option>
          <option value="upcoming">Upcoming</option>
          <option value="none">No due date</option>
        </select>
      </label>
      <label className="task-field">Sort by
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="due">Due date</option>
          <option value="priority">Priority</option>
        </select>
      </label>
    </div>
    {!!items.length && !shown.length && <p className="empty">No tasks match these filters.</p>}
    {!items.length && <p className="empty">This list has no tasks. Add one above.</p>}
    <ul>{shown.map(t => {
      const taskPriority = normalizePriority(t.priority) || 'medium'
      return <li key={t.id} className={t.completed ? 'task done' : 'task'}>
        <label><input type="checkbox" checked={!!t.completed} disabled={busy[`t${t.id}`]} onChange={() => onToggle(t)} /><span>{t.title}</span></label>
        {t.dueDate && <span className={`task-due ${dueStatus(t.dueDate) || ''}`}>{dueStatus(t.dueDate) === 'overdue' ? 'Overdue' : 'Due'} {formatDueDate(t.dueDate)}</span>}
        <span className={`priority ${taskPriority}`}>{taskPriority[0].toUpperCase() + taskPriority.slice(1)}</span>
        <IconButton label="Edit task" icon={Pencil} onClick={() => onEdit(t)} />
        <IconButton label="Delete task" icon={Trash2} onClick={() => onDelete(t)} />
      </li>
    })}</ul>
  </>
}
