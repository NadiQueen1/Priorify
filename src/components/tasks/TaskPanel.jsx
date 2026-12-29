import { useEffect, useRef, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import IconButton from '../common/IconButton'
import { validateItemName } from '../../utils/validation'
import { dueStatus, filterAndSortTasks, formatDueDate, normalizePriority, priorities } from '../../utils/tasks'

export default function TaskPanel({ list, items, busy, onAdd, onToggle, onEdit, onDelete }) {
  const [title, setTitle] = useState('')
  const [titleError, setTitleError] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('medium')
  const [filter, setFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [dueFilter, setDueFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('due')
  const searchRef = useRef(null)
  const titleRef = useRef(null)
  const open = items.filter(task => !task.completed).length
  const shown = filterAndSortTasks(items, { status: filter, priority: priorityFilter, due: dueFilter, query, sort })

  useEffect(() => {
    function shortcuts(event) {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (event.key === '/') { event.preventDefault(); searchRef.current?.focus() }
      if (event.key.toLowerCase() === 'n' && !event.ctrlKey && !event.metaKey) { event.preventDefault(); titleRef.current?.focus() }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [])

  function clearFilters() {
    setFilter('All'); setPriorityFilter('All'); setDueFilter('All'); setQuery(''); setSort('due')
  }

  async function submit(event) {
    event.preventDefault()
    const message = validateItemName(title, 'Task name')
    setTitleError(message)
    if (message) return
    const cleanTitle = title.trim()
    if (await onAdd({ title: cleanTitle, dueDate: dueDate || null, priority })) {
      setTitle(''); setDueDate(''); setPriority('medium')
    }
  }

  const hasFilters = filter !== 'All' || priorityFilter !== 'All' || dueFilter !== 'All' || query
  return <>
    <div className="row between"><h2>{list.name}</h2><span>{open} open</span></div>
    <progress aria-label="List progress" max={items.length || 1} value={items.length - open} />
    <form className="task-form" onSubmit={submit}>
      <label className="task-field task-title">Task<input ref={titleRef} aria-label="New task" placeholder="What needs doing?" maxLength={200} value={title} aria-invalid={!!titleError} aria-describedby={titleError ? "new-task-error" : undefined} onChange={event => { setTitle(event.target.value); setTitleError('') }} />{titleError && <small id="new-task-error" role="alert" className="error">{titleError}</small>}</label>
      <label className="task-field">Due date<input type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} /></label>
      <label className="task-field">Priority<select value={priority} onChange={event => setPriority(event.target.value)}>{priorities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</select></label>
      <button className="btn" disabled={busy[`add${list.id}`]}>Add task</button>
    </form>
    <div className="task-controls">
      <label className="task-field task-search">Search tasks <kbd>/</kbd><input ref={searchRef} type="search" value={query} placeholder="Find a task" onChange={event => setQuery(event.target.value)} /></label>
      <div className="filters" role="group" aria-label="Filter tasks">{['All', 'Open', 'Focus', 'Done'].map(value => <button key={value} aria-pressed={value === filter} onClick={() => setFilter(value)}>{value}</button>)}</div>
      <label className="task-field">Priority filter<select value={priorityFilter} onChange={event => setPriorityFilter(event.target.value)}><option value="All">All priorities</option>{priorities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</select></label>
      <label className="task-field">Due date filter<select value={dueFilter} onChange={event => setDueFilter(event.target.value)}><option value="All">All due dates</option><option value="overdue">Overdue</option><option value="today">Due today</option><option value="upcoming">Upcoming</option><option value="none">No due date</option></select></label>
      <label className="task-field">Sort by<select value={sort} onChange={event => setSort(event.target.value)}><option value="due">Due date</option><option value="priority">Priority</option></select></label>
    </div>
    {!!items.length && <div className="task-list-heading"><span>{shown.length} {shown.length === 1 ? 'task' : 'tasks'} shown</span>{hasFilters && <button className="link" type="button" onClick={clearFilters}>Clear filters</button>}</div>}
    {!!items.length && !shown.length && <p className="empty">No tasks match these filters.</p>}
    {!items.length && <p className="empty">This list has no tasks. Add one above.</p>}
    <ul>{shown.map(task => {
      const taskPriority = normalizePriority(task.priority) || 'medium'
      return <li key={task.id} className={task.completed ? 'task done' : 'task'}>
        <label><input type="checkbox" checked={!!task.completed} disabled={busy[`t${task.id}`]} onChange={() => onToggle(task)} /><span>{task.title}</span></label>
        {task.dueDate && <span className={`task-due ${dueStatus(task.dueDate) || ''}`}>{dueStatus(task.dueDate) === 'overdue' ? 'Overdue' : 'Due'} {formatDueDate(task.dueDate)}</span>}
        <span className={`priority ${taskPriority}`}>{taskPriority[0].toUpperCase() + taskPriority.slice(1)}</span>
        <IconButton label="Edit task" icon={Pencil} onClick={() => onEdit(task)} />
        <IconButton label="Delete task" icon={Trash2} onClick={() => onDelete(task)} />
      </li>
    })}</ul>
  </>
}
