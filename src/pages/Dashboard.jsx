import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import useWorkspace from '../hooks/useWorkspace'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import TaskPanel from '../components/tasks/TaskPanel'
import CountUp from '../components/common/CountUp'
import Modal from '../components/common/Modal'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const ws = useWorkspace()
  const [menu, setMenu] = useState(false), [modal, setModal] = useState(null), [hidden, setHidden] = useState(false)
  const signOut = () => logout().catch(e => ws.notify(e.message, true))
  const list = ws.lists.find(l => l.id === ws.selected)
  const every = Object.values(ws.tasks).flat()
  const done = every.filter(t => t.completed).length

  const newList = () => setModal({ title: 'New list', initial: '', action: 'Create list', onSubmit: ws.createList })
  const renameList = l => setModal({ title: 'Rename list', initial: l.name, action: 'Save name', onSubmit: v => ws.renameList(l.id, v) })
  const deleteList = l => setModal({ title: 'Delete list?', text: `“${l.name}” and its tasks will be permanently deleted.`, action: 'Delete list', onSubmit: () => ws.deleteList(l.id) })

  return <div className={hidden ? 'shell collapsed' : 'shell'}>
    <Sidebar open={menu} close={() => setMenu(false)} ws={ws} user={user} onNew={newList} onRename={renameList} onDelete={deleteList} onLogout={signOut} />
    <main>
      <Header user={user} openMenu={() => matchMedia('(max-width: 767px)').matches ? setMenu(true) : setHidden(h => !h)} onLogout={signOut} />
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
              onEdit={t => setModal({ title: 'Edit task', initial: t.title, action: 'Save task', onSubmit: v => ws.updateTask(list.id, t.id, { title: v }) })}
              onDelete={t => setModal({ title: 'Delete task?', text: `“${t.title}” will be permanently deleted.`, action: 'Delete task', onSubmit: () => ws.deleteTask(list.id, t.id) })} />}
        </section>
      </>}
    </main>
    {modal && <Modal {...modal} onClose={() => setModal(null)} />}
    {ws.toast && <div role="status" className={ws.toast.bad ? 'toast bad' : 'toast'}>{ws.toast.text}</div>}
  </div>
}
