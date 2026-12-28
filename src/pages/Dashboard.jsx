import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import useWorkspace from '../hooks/useWorkspace'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import TaskPanel from '../components/tasks/TaskPanel'
import CountUp from '../components/common/CountUp'
import Modal from '../components/common/Modal'
import TaskEditor from '../components/tasks/TaskEditor'
import { dueReminders, localDateKey } from '../utils/tasks'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const ws = useWorkspace()
  const [menu, setMenu] = useState(false), [modal, setModal] = useState(null), [taskModal, setTaskModal] = useState(null), [hidden, setHidden] = useState(false)
  const [notificationPermission, setNotificationPermission] = useState(() => typeof Notification === 'undefined' ? 'unsupported' : Notification.permission)
  const reminded = useRef(new Set())
  const signOut = () => logout().catch(e => ws.notify(e.message, true))
  const list = ws.lists.find(l => l.id === ws.selected)
  const every = useMemo(() => Object.values(ws.tasks).flat(), [ws.tasks])
  const done = every.filter(t => t.completed).length
  useEffect(() => {
    function checkReminders() {
      const due = dueReminders(every, localDateKey()).filter(task => !reminded.current.has(task.id))
      if (!due.length) return
      due.forEach(task => reminded.current.add(task.id))
      const message = due.length === 1 ? `Task due: ${due[0].title}` : `${due.length} tasks are due`
      ws.notify(message)
      if (notificationPermission === 'granted') {
        try {
          new Notification('Priorify reminder', { body: message })
        } catch (error) {
          ws.notify(`In-app reminder shown, but browser notification failed: ${error.message}`, true)
        }
      }
    }
    checkReminders()
    const timer = setInterval(checkReminders, 60_000)
    return () => clearInterval(timer)
  }, [every, notificationPermission, ws.notify])

  async function enableBrowserNotifications() {
    try { setNotificationPermission(await Notification.requestPermission()) }
    catch (error) { ws.notify(`Could not enable browser reminders: ${error.message}`, true) }
  }

  const newList = () => setModal({ title: 'New list', initial: '', action: 'Create list', onSubmit: ws.createList })
  const renameList = l => setModal({ title: 'Rename list', initial: l.name, action: 'Save name', onSubmit: v => ws.renameList(l.id, v) })
  const deleteList = l => setModal({ title: 'Delete list?', text: `“${l.name}” and its tasks will be permanently deleted.`, action: 'Delete list', onSubmit: () => ws.deleteList(l.id) })

  return <div className={hidden ? 'shell collapsed' : 'shell'}>
    <Sidebar open={menu} close={() => setMenu(false)} ws={ws} user={user} onNew={newList} onRename={renameList} onDelete={deleteList} onLogout={signOut} />
    <main>
      <Header user={user} openMenu={() => matchMedia('(max-width: 767px)').matches ? setMenu(true) : setHidden(h => !h)} onLogout={signOut}
        notificationPermission={notificationPermission} onEnableNotifications={enableBrowserNotifications} />
      {ws.status === 'loading' && <p>Loading your lists…</p>}
      {ws.status === 'failed' && <button className="btn" onClick={ws.load}>Try again</button>}
      {ws.status === 'ready' && <>
        <section className="stats">{[['Total lists', ws.lists.length], ['Total tasks', every.length], ['Open tasks', every.length - done], ['Completed', done]].map(([k, v]) =>
          <div className="card" key={k}><span>{k}</span><strong><CountUp value={v} /></strong></div>)}</section>
        <section className="card overall">
          <div className="ring" style={{ '--p': every.length ? Math.round(done / every.length * 100) : 0 }}><b>{every.length ? Math.round(done / every.length * 100) : 0}%</b></div>
          <div><h2>Overall progress</h2><p>{every.length ? `${done} of ${every.length} tasks completed` : 'Add a task to start tracking.'}</p></div>
        </section>
        <section className="card">
          {!list ? <div className="empty"><p>You have no lists yet.</p><button className="btn" onClick={newList}>Create your first list</button></div>
            : <TaskPanel key={list.id} list={list} items={ws.tasks[list.id] || []} busy={ws.busy}
              onAdd={v => ws.addTask(list.id, v)}
              onToggle={t => ws.updateTask(list.id, t.id, { completed: !t.completed })}
              onEdit={task => setTaskModal({ task, listId: list.id })}
              onDelete={t => setModal({ title: 'Delete task?', text: `“${t.title}” will be permanently deleted.`, action: 'Delete task', onSubmit: () => ws.deleteTask(list.id, t.id) })} />}
        </section>
      </>}
    </main>
    {modal && <Modal {...modal} onClose={() => setModal(null)} />}
    {taskModal && <TaskEditor task={taskModal.task} onSubmit={value => ws.updateTask(taskModal.listId, taskModal.task.id, value)} onClose={() => setTaskModal(null)} />}
    {ws.toast && <div role="status" className={ws.toast.bad ? 'toast bad' : 'toast'}>{ws.toast.text}</div>}
  </div>
}
