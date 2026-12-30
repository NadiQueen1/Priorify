import { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useLocation, useNavigate } from 'react-router-dom'
import useWorkspace from '../hooks/useWorkspace'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import TaskPanel from '../components/tasks/TaskPanel'
import CountUp from '../components/common/CountUp'
import Modal from '../components/common/Modal'
import TaskEditor from '../components/tasks/TaskEditor'
import FeatureWorkspace from '../components/FeatureWorkspace'
import { dueReminders, localDateKey } from '../utils/tasks'
import TaskFlow from './TaskFlow'
import { ProfilePage, SettingsPage } from './AccountPages'
import { Link } from 'react-router-dom'
import { Home, CalendarDays, Plus, UserRound } from 'lucide-react'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const ws = useWorkspace()
  const [menu, setMenu] = useState(false), [modal, setModal] = useState(null), [taskModal, setTaskModal] = useState(null), [hidden, setHidden] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const route = location.pathname.replace('/dashboard', '').replace(/^\//, '')
  const featureView = ['summary','calendar','recurring','reminders','board','checklists','analytics'].includes(route) ? route : null
  const listRouteId = route.startsWith('lists/') ? route.slice('lists/'.length) : null
  const [notificationPermission, setNotificationPermission] = useState(() => typeof Notification === 'undefined' ? 'unsupported' : Notification.permission)
  const reminded = useRef(new Set())
  const signOut = () => logout().catch(e => ws.notify(e.message, true))
  const list = ws.lists.find(l => l.id === (listRouteId || ws.selected))
  const every = useMemo(() => Object.values(ws.tasks).flat(), [ws.tasks])
  const done = every.filter(t => t.completed).length
  const todayKey = localDateKey()
  const overdue = every.filter(t => !t.completed && t.dueDate && t.dueDate < todayKey).length
  const dueToday = every.filter(t => !t.completed && t.dueDate === todayKey).length
  const highPriority = every.filter(t => !t.completed && t.priority === 'high').length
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
      {ws.status === 'loading' && <div className="loading-skeletons" role="status" aria-label="Loading your workspace"><i className="skeleton"/><i className="skeleton"/><i className="skeleton"/><i className="skeleton"/></div>}
      {ws.status === 'failed' && <button className="btn" onClick={ws.load}>Try again</button>}
      {ws.status === 'ready' && <>
        {route === 'new-task' ? <TaskFlow lists={ws.lists} onCreateList={ws.createList} onAdd={ws.addTask} notify={ws.notify} /> : route === 'profile' ? <ProfilePage /> : route === 'settings' ? <SettingsPage /> : featureView ? <>
          <div className="page-intro"><span className="eyebrow">PRIORIFY WORKSPACE</span><h1>{({summary:'Daily summary',calendar:'Calendar',recurring:'Recurring tasks',reminders:'Smart reminders',board:'Kanban board',checklists:'Subtasks & checklists',analytics:'Productivity analytics'})[featureView] || 'Workspace'}</h1><p>Everything you need, focused in one place.</p></div>
          <FeatureWorkspace view={featureView} lists={ws.lists} tasks={ws.tasks} onUpdate={ws.updateTask} onEdit={task => setTaskModal({ task, listId: task.listId })} notify={ws.notify} remindersEnabled={notificationPermission === 'granted'} onEnableReminders={enableBrowserNotifications} />
        </> : listRouteId ? <>
          {list ? <><div className="page-intro"><span className="eyebrow">MY LISTS</span><h1>{list.name}</h1><p>Manage the tasks in this list.</p></div><section className="card"><TaskPanel key={list.id} list={list} items={ws.tasks[list.id] || []} busy={ws.busy} onAdd={v => ws.addTask(list.id, v)} onToggle={t => ws.updateTask(list.id, t.id, { completed: !t.completed })} onEdit={task => setTaskModal({ task, listId: list.id })} onUpdateSubtasks={(task,subtasks)=>ws.updateTask(list.id,task.id,{subtasks})} onDelete={t => setModal({ title: 'Delete task?', text: `“${t.title}” will be permanently deleted.`, action: 'Delete task', onSubmit: () => ws.deleteTask(list.id, t.id) })} /></section></> : <div className="empty"><h2>List not found</h2><button className="btn" onClick={()=>navigate('/dashboard')}>Back to overview</button></div>}
        </> : <>
          <section className="stats">{[
            ['To do', every.length - done, 'Tasks still in progress'], ['Due today', dueToday, 'Tasks needing attention'], ['Completed', done, 'Tasks you have finished'],
          ].map(([k, v, hint]) => <div className={`card stat-${k.toLowerCase().replaceAll(' ', '-')}`} key={k}><span>{k}</span><strong><CountUp value={v} /></strong><small>{hint}</small></div>)}</section>
          <FeatureWorkspace view="summary" lists={ws.lists} tasks={ws.tasks} onUpdate={ws.updateTask} onEdit={task => setTaskModal({ task, listId: task.listId })} notify={ws.notify} remindersEnabled={notificationPermission === 'granted'} onEnableReminders={enableBrowserNotifications} />
          <section className="card recent-activity"><div className="row between"><div><span className="eyebrow">YOUR WORKSPACE</span><h2>Recent activity</h2></div><Link className="link" to="/dashboard/new-task">Add a task</Link></div>{every.length ? [...every].slice(-5).reverse().map(t=><div className="activity-item" key={t.id}><span className={t.completed?'activity-check done':'activity-check'}>{t.completed?'✓':'•'}</span><div><b>{t.title}</b><small>{t.completed?'Marked as completed':`In ${ws.lists.find(l=>l.id===t.listId)?.name||'your list'}`}</small></div></div>) : <p className="muted">Your recent task updates will appear here. Start by adding your first task.</p>}</section>
          <section className="card overall"><div className="ring" style={{ '--p': every.length ? Math.round(done / every.length * 100) : 0 }}><b>{every.length ? Math.round(done / every.length * 100) : 0}%</b></div><div className="progress-copy"><h2>Your progress</h2><p>{every.length ? `${done} of ${every.length} tasks completed` : 'Add a task to start tracking.'}</p><div className="progress-insights"><span><i className="dot dot-warning" /> {dueToday} due today</span><span><i className="dot dot-danger" /> {overdue} overdue</span><span><i className="dot dot-brand" /> {highPriority} high priority</span></div></div></section>
          <section className="card">{!list ? <div className="empty"><p>You have no lists yet.</p><button className="btn" onClick={newList}>Create your first list</button></div> : <TaskPanel key={list.id} list={list} items={ws.tasks[list.id] || []} busy={ws.busy} onAdd={v => ws.addTask(list.id, v)} onToggle={t => ws.updateTask(list.id, t.id, { completed: !t.completed })} onEdit={task => setTaskModal({ task, listId: list.id })} onUpdateSubtasks={(task,subtasks)=>ws.updateTask(list.id,task.id,{subtasks})} onDelete={t => setModal({ title: 'Delete task?', text: `“${t.title}” will be permanently deleted.`, action: 'Delete task', onSubmit: () => ws.deleteTask(list.id, t.id) })} />}</section>
        </>}
      </>}
    </main>
    <nav className="mobile-bottom-nav" aria-label="Quick navigation"><Link to="/dashboard" aria-label="Overview"><Home size={19}/><span>Home</span></Link><Link to="/dashboard/calendar" aria-label="Calendar"><CalendarDays size={19}/><span>Calendar</span></Link><Link className="mobile-add" to="/dashboard/new-task" aria-label="New task"><Plus size={22}/></Link><Link to="/dashboard/profile" aria-label="Profile"><UserRound size={19}/><span>Profile</span></Link></nav>
    {modal && <Modal {...modal} onClose={() => setModal(null)} />}
    {taskModal && <TaskEditor task={taskModal.task} onSubmit={value => ws.updateTask(taskModal.listId, taskModal.task.id, value)} onClose={() => setTaskModal(null)} />}
    {ws.toast && <div role="status" className={ws.toast.bad ? 'toast bad' : 'toast'}>{ws.toast.text}</div>}
  </div>
}
