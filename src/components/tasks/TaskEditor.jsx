import { useEffect, useRef, useState } from 'react'
import { validateItemName } from '../../utils/validation'
import { normalizePriority, priorities } from '../../utils/tasks'

export default function TaskEditor({ task, onSubmit, onClose }) {
  const ref = useRef()
  const [title, setTitle] = useState(task.title)
  const [dueDate, setDueDate] = useState(task.dueDate || '')
  const [priority, setPriority] = useState(() => normalizePriority(task.priority) || 'medium')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => { ref.current.showModal() }, [])

  async function submit(event) {
    event.preventDefault()
    const message = validateItemName(title, 'Task name')
    setError(message)
    if (message) return
    setBusy(true)
    if (await onSubmit({ title: title.trim(), dueDate: dueDate || null, priority })) onClose()
    else setBusy(false)
  }

  return <dialog ref={ref} onClose={onClose}>
    <form onSubmit={submit} noValidate>
      <h2>Edit task</h2>
      <label className="task-field">Task title<input autoFocus required maxLength={200} value={title} aria-invalid={!!error} aria-describedby={error ? "edit-task-error" : undefined} onChange={event => { setTitle(event.target.value); setError('') }} />{error && <small id="edit-task-error" role="alert" className="error">{error}</small>}</label>
      <label className="task-field">Due date<input type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} /></label>
      <label className="task-field">Priority<select value={priority} onChange={event => setPriority(event.target.value)}>{priorities.map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</select></label>
      <div className="row end"><button type="button" className="link" onClick={onClose}>Cancel</button><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save task'}</button></div>
    </form>
  </dialog>
}
