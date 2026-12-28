import { useEffect, useState } from 'react'
import * as listApi from '../services/listService'
import * as taskApi from '../services/taskService'

export default function useWorkspace() {
  const [lists, setLists] = useState([]), [tasks, setTasks] = useState({}), [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('loading'), [toast, setToast] = useState(null), [busy, setBusy] = useState({})
  const notify = (text, bad) => setToast({ text, bad })
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t) }, [toast])

  async function load() {
    setStatus('loading')
    try {
      const all = await listApi.all()
      const items = await Promise.all(all.map(l => taskApi.all(l.id)))
      setLists(all); setTasks(Object.fromEntries(all.map((l, i) => [l.id, items[i]])))
      setSelected(all[0]?.id ?? null); setStatus('ready')
    } catch (e) { notify(e.message, true); setStatus('failed') }
  }
  useEffect(() => { load() }, [])

  // Blocks duplicate requests and updates the screen only after the server agrees
  async function run(key, request, apply, success) {
    if (busy[key]) return false
    setBusy(b => ({ ...b, [key]: true }))
    try { const res = await request(); apply(res?.list ?? res?.item ?? res); notify(success); return true }
    catch (e) { notify(e.message, true); return false }
    finally { setBusy(b => ({ ...b, [key]: false })) }
  }
  const setItems = (id, change) => setTasks(t => ({ ...t, [id]: change(t[id] || []) }))

  return {
    lists, tasks, selected, setSelected, status, toast, busy, load, notify,
    createList: name => run('list', () => listApi.create(name), l => { setLists(x => [...x, l]); setItems(l.id, () => []); setSelected(l.id) }, 'List created'),
    renameList: (id, name) => run(`l${id}`, () => listApi.rename(id, name), () => setLists(x => x.map(l => l.id === id ? { ...l, name } : l)), 'List renamed'),
    deleteList: id => run(`l${id}`, () => listApi.remove(id), () => {
      const rest = lists.filter(l => l.id !== id)
      setLists(rest); setTasks(({ [id]: _, ...t }) => t)
      setSelected(s => s === id ? rest[0]?.id ?? null : s)
    }, 'List deleted'),
    addTask: (listId, title) => run('add', () => taskApi.create(listId, title), t => setItems(listId, x => [...x, t]), 'Task added'),
    updateTask: (listId, id, body) => run(`t${id}`, () => taskApi.update(id, body), () => setItems(listId, x => x.map(t => t.id === id ? { ...t, ...body } : t)), 'Task saved'),
    deleteTask: (listId, id) => run(`t${id}`, () => taskApi.remove(id), () => setItems(listId, x => x.filter(t => t.id !== id)), 'Task deleted'),
  }
}
