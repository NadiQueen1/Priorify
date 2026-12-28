import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import useWorkspace from '../hooks/useWorkspace'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import TaskPanel from '../components/tasks/TaskPanel'
import CountUp from '../components/common/CountUp'
import Modal from '../components/common/Modal'
import TaskEditor from '../components/tasks/TaskEditor'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const ws = useWorkspace()
  const navigate = useNavigate()
  const { listId } = useParams()
  const [menu, setMenu] = useState(false)
  const [modal, setModal] = useState(null)
  const [taskModal, setTaskModal] = useState(null)
  const [hidden, setHidden] = useState(false)
  const list = ws.lists.find(item => String(item.id) === (listId || String(ws.selected)))
  const allTasks = useMemo(() => Object.values(ws.tasks).flat(), [ws.tasks])
  const completed = allTasks.filter(task => task.completed).length

  const newList = () => setModal({ title: 'New list', initial: '', action: 'Create list', onSubmit: ws.createList })
  const renameList = item => setModal({ title: 'Rename list', initial: item.name, action: 'Save name', onSubmit: value => ws.renameList(item.id, value) })
  const deleteList = item => setModal({ title: 'Delete list?', text: `“${item.name}” and its tasks will be permanently deleted.`, action: 'Delete list', onSubmit: async () => {
    const removed = await ws.deleteList(item.id)
    if (removed && listId) navigate('/dashboard')
    return removed
  } })
  const signOut = () => logout().catch(error => ws.notify(error.message, true))

  useEffect(() => {
    if (listId && ws.status === 'ready' && list && String(ws.selected) !== String(list.id)) ws.setSelected(list.id)
  }, [listId, list, ws.selected, ws.setSelected, ws.status])

  if (listId && ws.status === 'ready' && !list) return <div className="center"><h1>List not found</h1><button className="btn" onClick={() => navigate('/dashboard')}>Back to overview</button></div>

  return <div className={hidden ? 'shell collapsed' : 'shell'}>
    <Sidebar open={menu} close={() => setMenu(false)} ws={ws} user={user} onNew={newList} onRename={renameList} onDelete={deleteList} onLogout={signOut} />
    <main>
      <Header user={user} openMenu={() => matchMedia('(max-width: 767px)').matches ? setMenu(true) : setHidden(value => !value)} onLogout={signOut} />
      {ws.status === 'loading' && <p role="status">Loading your lists…</p>}
      {ws.status === 'failed' && <button className="btn" onClick={ws.load}>Try again</button>}
      {ws.status === 'ready' && <>
        {listId ? <>
          <div className="page-intro"><h1>{list?.name}</h1><p>Tasks in this list</p></div>
          {list && <section className="card"><TaskPanel key={list.id} list={list} items={ws.tasks[list.id] || []} busy={ws.busy}
            onAdd={value => ws.addTask(list.id, value)}
            onToggle={task => ws.updateTask(list.id, task.id, { completed: !task.completed })}
            onEdit={task => setTaskModal({ task, listId: list.id })}
            onDelete={task => setModal({ title: 'Delete task?', text: `${task.title} will be permanently deleted.`, action: 'Delete task', onSubmit: () => ws.deleteTask(list.id, task.id) })} /></section>}
        </> : <>
          <div className="page-intro"><h1>Your tasks</h1><p>Keep your lists clear and your next steps moving.</p></div>
          <section className="stats">{[
            ['Lists', ws.lists.length], ['All tasks', allTasks.length], ['Open tasks', allTasks.length - completed], ['Completed', completed],
          ].map(([label, value]) => <div className="card" key={label}><span>{label}</span><strong><CountUp value={value} /></strong></div>)}</section>
          <section className="card overall"><div className="ring" style={{ '--p': allTasks.length ? Math.round(completed / allTasks.length * 100) : 0 }}><b>{allTasks.length ? Math.round(completed / allTasks.length * 100) : 0}%</b></div><div><h2>Progress</h2><p>{allTasks.length ? `${completed} of ${allTasks.length} tasks completed` : 'Add a task to get started.'}</p></div></section>
          <section className="card">{!list ? <div className="empty"><h2>No lists yet</h2><p>Create a list to start organizing tasks.</p><button className="btn" onClick={newList}>Create a list</button></div> : <TaskPanel key={list.id} list={list} items={ws.tasks[list.id] || []} busy={ws.busy}
            onAdd={value => ws.addTask(list.id, value)}
            onToggle={task => ws.updateTask(list.id, task.id, { completed: !task.completed })}
            onEdit={task => setTaskModal({ task, listId: list.id })}
            onDelete={task => setModal({ title: 'Delete task?', text: `${task.title} will be permanently deleted.`, action: 'Delete task', onSubmit: () => ws.deleteTask(list.id, task.id) })} />}</section>
        </>}
      </>}
    </main>
    {modal && <Modal {...modal} onClose={() => setModal(null)} />}
    {taskModal && <TaskEditor task={taskModal.task} onSubmit={value => ws.updateTask(taskModal.listId, taskModal.task.id, value)} onClose={() => setTaskModal(null)} />}
    {ws.toast && <div role="status" className={ws.toast.bad ? 'toast bad' : 'toast'}>{ws.toast.text}</div>}
  </div>
}
