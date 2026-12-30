import { useEffect, useRef, useState } from 'react'
import { normalizePriority, priorities } from '../../utils/tasks'

export default function TaskEditor({ task, onSubmit, onClose }) {
  const ref = useRef()
  const [title, setTitle] = useState(task.title)
  const [dueDate, setDueDate] = useState(task.dueDate || '')
  const [priority, setPriority] = useState(() => normalizePriority(task.priority) || 'medium')
  const [recurrence, setRecurrence] = useState(task.recurrence || 'none')
  const [subtasks, setSubtasks] = useState((task.subtasks || []).map(x=>x.title).join(', '))
  const [busy, setBusy] = useState(false)

  useEffect(() => { ref.current.showModal() }, [])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    if (await onSubmit({ title: title.trim(), dueDate: dueDate || null, priority, recurrence, subtasks: subtasks.split(',').map(x=>x.trim()).filter(Boolean).map((title,index)=>({id:task.subtasks?.[index]?.id || `local-${Date.now()}-${index}`,title,completed:!!task.subtasks?.[index]?.completed})) })) onClose()
    else setBusy(false)
  }

  return <dialog ref={ref} onClose={onClose}>
    <form onSubmit={submit}>
      <h2>Edit task</h2>
      <label className="task-field">Task title
        <input autoFocus required maxLength={200} value={title} onChange={event => setTitle(event.target.value)} />
      </label>
      <label className="task-field">Due date
        <input type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} />
      </label>
      <label className="task-field">Priority
        <select value={priority} onChange={event => setPriority(event.target.value)}>
          {priorities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}
        </select>
      </label>
      <label className="task-field">Repeat
        <select value={recurrence} onChange={e=>setRecurrence(e.target.value)}><option value="none">Does not repeat</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option></select>
      </label>
      <label className="task-field">Subtasks <small>Separate steps with commas</small>
        <textarea rows="3" value={subtasks} onChange={e=>setSubtasks(e.target.value)} placeholder="Research, Draft, Review" />
      </label>
      <div className="row end">
        <button type="button" className="link" onClick={onClose}>Cancel</button>
        <button className="btn" disabled={busy || !title.trim()}>{busy ? 'Saving…' : 'Save task'}</button>
      </div>
    </form>
  </dialog>
}
