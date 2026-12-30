import { useEffect, useRef, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import IconButton from '../common/IconButton'
import { dueStatus, filterAndSortTasks, formatDueDate, normalizePriority, priorities } from '../../utils/tasks'
export default function TaskPanel({ list, items, busy, onAdd, onToggle, onEdit, onDelete, onUpdateSubtasks }) {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('medium')
  const [recurrence, setRecurrence] = useState('none')
  const [subtasksText, setSubtasksText] = useState('')
  const [filter, setFilter] = useState('All')
  const [priorityFilter, setPriorityFilter] = useState('All')
  const [dueFilter, setDueFilter] = useState('All')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('due')
  const searchRef = useRef(null)
  const titleRef = useRef(null)
  const open = items.filter(t => !t.completed).length
  const shown = filterAndSortTasks(items, {
    status: filter,
    priority: priorityFilter,
    due: dueFilter,
    query,
    sort,
  })
  useEffect(() => {
    function shortcuts(event) {
      if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key.toLowerCase() === 'n' && !event.ctrlKey && !event.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        event.preventDefault()
        titleRef.current?.focus()
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [])
  function clearFilters() {
    setFilter('All'); setPriorityFilter('All'); setDueFilter('All'); setQuery(''); setSort('due')
  }
  async function submit(e) {
    e.preventDefault()
    const value = title.trim()
    if (value && await onAdd({ title: value, dueDate: dueDate || null, priority, recurrence, status: 'todo', subtasks: subtasksText.split(',').map(x=>x.trim()).filter(Boolean).map((title,index)=>({id:`local-${Date.now()}-${index}`,title,completed:false})) })) {
      setTitle('')
      setDueDate('')
      setPriority('medium')
      setRecurrence('none')
      setSubtasksText('')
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
        <input ref={titleRef} aria-label="New task" placeholder="What needs doing?" maxLength={200} value={title} onChange={e => setTitle(e.target.value)} />
      </label>
      <label className="task-field">Due date
        <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
      </label>
      <label className="task-field">Priority
        <select value={priority} onChange={e => setPriority(e.target.value)}>
          {priorities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
        </select>
      </label>
      <label className="task-field">Repeat
        <select value={recurrence} onChange={e=>setRecurrence(e.target.value)}><option value="none">Does not repeat</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select>
      </label>
      <label className="task-field task-subtasks">Subtasks <small>Separate steps with commas</small>
        <input value={subtasksText} onChange={e=>setSubtasksText(e.target.value)} placeholder="e.g. Research, Draft, Review" />
      </label>
      <button className="btn" disabled={busy.add || !title.trim()}>Add task</button>
    </form>
    <div className="task-controls">
      <label className="task-field task-search">Search tasks <kbd>/</kbd>
        <input ref={searchRef} type="search" value={query} placeholder="Find a task" onChange={e => setQuery(e.target.value)} />
      </label>
      <div className="filters" role="group" aria-label="Filter tasks">{['All', 'Open', 'Focus', 'Done'].map(f =>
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
    {!!items.length && <div className="task-list-heading"><span>{shown.length} {shown.length === 1 ? 'task' : 'tasks'} shown</span>{(filter !== 'All' || priorityFilter !== 'All' || dueFilter !== 'All' || query) && <button className="link" type="button" onClick={clearFilters}>Clear filters</button>}</div>}
    {!!items.length && !shown.length && <p className="empty">No tasks match these filters. Try clearing your filters.</p>}
    {!items.length && <p className="empty">This list has no tasks. Add one above.</p>}
    <ul>{shown.map(t => {
      const taskPriority = normalizePriority(t.priority) || 'medium'
      return <li key={t.id} className={t.completed ? 'task done' : 'task'}>
        <label><input type="checkbox" checked={!!t.completed} disabled={busy[`t${t.id}`]} onChange={() => onToggle(t)} /><span>{t.title}</span></label>
        {!!t.subtasks?.length && <div className="subtask-checklist">{t.subtasks.map((sub,index)=><label key={sub.id || index}><input type="checkbox" checked={!!sub.completed} onChange={()=>onUpdateSubtasks(t,t.subtasks.map((item,i)=>i===index?{...item,completed:!item.completed}:item))} /><span>{sub.title}</span></label>)}</div>}
        {t.dueDate && <span className={`task-due ${dueStatus(t.dueDate) || ''}`}>{dueStatus(t.dueDate) === 'overdue' ? 'Overdue' : 'Due'} {formatDueDate(t.dueDate)}</span>}
        <span className={`priority ${taskPriority}`}>{taskPriority[0].toUpperCase() + taskPriority.slice(1)}</span>
        {t.recurrence && t.recurrence !== 'none' && <small className="task-meta">↻ {t.recurrence}</small>}
        {!!t.subtasks?.length && <small className="task-meta">{t.subtasks.filter(x=>x.completed).length}/{t.subtasks.length} steps</small>}
        <IconButton label="Edit task" icon={Pencil} onClick={() => onEdit(t)} />
        <IconButton label="Delete task" icon={Trash2} onClick={() => onDelete(t)} />
      </li>
    })}</ul>
  </>
}
