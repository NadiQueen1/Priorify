import { useCallback, useEffect, useRef, useState } from 'react'
import * as listApi from '../services/listService'
import * as taskApi from '../services/taskService'
import { mergeCreatedTask } from '../utils/tasks'

export default function useWorkspace() {
  const [lists, setLists] = useState([]), [tasks, setTasks] = useState({}), [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('loading'), [toast, setToast] = useState(null), [busy, setBusy] = useState({})
  const busyRef = useRef(new Set())
  const mounted = useRef(false)
  const notify = useCallback((text, bad) => setToast({ text, bad }), [])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t) }, [toast])

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const all = await listApi.all()
      const items = await Promise.all(all.map(l => taskApi.all(l.id)))
      setLists(all); setTasks(Object.fromEntries(all.map((l, i) => [l.id, items[i]])))
      setSelected(current => all.some(l => l.id === current) ? current : all[0]?.id ?? null); setStatus('ready')
    } catch (e) { notify(e.message, true); setStatus('failed') }
  }, [notify])
  useEffect(() => { mounted.current = true; load(); return () => { mounted.current = false } }, [load])

  // Blocks duplicate requests and updates the screen only after the server agrees
  async function run(key, request, apply, success) {
    if (busyRef.current.has(key)) return false
    busyRef.current.add(key)
    setBusy(b => ({ ...b, [key]: true }))
    try { const res = await request(); apply(res?.list ?? res?.item ?? res); notify(success); return true }
    catch (e) { notify(e.message, true); return false }
    finally { busyRef.current.delete(key); if (mounted.current) setBusy(b => ({ ...b, [key]: false })) }
  }
  const setItems = (id, change) => setTasks(t => ({ ...t, [id]: change(t[id] || []) }))

  return {
    lists, tasks, selected, setSelected, status, toast, busy, load, notify,
    createList: async name => { let created = null; const ok = await run('list', () => listApi.create(name), l => { created = l; setLists(x => [...x, l]); setItems(l.id, () => []); setSelected(l.id) }, 'List created'); return ok ? created : null },
    renameList: (id, name) => run(`l${id}`, () => listApi.rename(id, name), () => setLists(x => x.map(l => l.id === id ? { ...l, name } : l)), 'List renamed'),
    deleteList: id => run(`l${id}`, () => listApi.remove(id), () => {
      const rest = lists.filter(l => l.id !== id)
      setLists(rest)
      setSelected(current => current === id ? rest[0]?.id ?? null : current)
      setTasks(current => { const next = { ...current }; delete next[id]; return next })
    }, 'List deleted'),
    addTask: (listId, task) => run(`add${listId}`, () => taskApi.create(listId, task), response => {
      const created = mergeCreatedTask(task, response)
      setItems(listId, items => [...items, created])
    }, 'Task added'),
    updateTask: (listId, id, body) => run(`t${id}`, () => taskApi.update(id, body), () => setItems(listId, x => x.map(t => t.id === id ? { ...t, ...body, completed: body.status ? body.status === 'done' : body.completed ?? t.completed, status: body.status ?? (body.completed !== undefined ? (body.completed ? 'done' : 'todo') : t.status ?? (t.completed ? 'done' : 'todo')) } : t)), 'Task saved'),
    deleteTask: (listId, id) => run(`t${id}`, () => taskApi.remove(id), () => setItems(listId, x => x.filter(t => t.id !== id)), 'Task deleted'),
  }
}
