import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, CheckCircle2, Clock3, Repeat2, ListChecks, BellRing } from 'lucide-react'
import { localDateKey, dueStatus, formatDueDate } from '../utils/tasks'


function dateKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
}
function shiftMonth(date, amount) { return new Date(date.getFullYear(), date.getMonth()+amount, 1) }

export default function FeatureWorkspace({ view, setView, lists, tasks, onUpdate, onEdit, notify, remindersEnabled, onEnableReminders }) {
  const all = useMemo(() => lists.flatMap(list => (tasks[list.id] || []).map(task => ({...task, listName:list.name, listId:list.id}))), [lists,tasks])
  const today = localDateKey()
  const open = all.filter(t=>!t.completed)
  const completed = all.filter(t=>t.completed)
  const overdue = open.filter(t=>t.dueDate && t.dueDate < today)
  const dueToday = open.filter(t=>t.dueDate === today)
  const upcoming = open.filter(t=>t.dueDate && t.dueDate > today).sort((a,b)=>a.dueDate.localeCompare(b.dueDate))
  const [month,setMonth] = useState(()=>new Date())
  const [selectedDate,setSelectedDate] = useState(today)
  const first = new Date(month.getFullYear(),month.getMonth(),1)
  const start = new Date(first); start.setDate(1-first.getDay())
  const days = Array.from({length:42},(_,i)=>{const d=new Date(start);d.setDate(start.getDate()+i);return d})
  const dayTasks = all.filter(t=>t.dueDate===selectedDate)
  const [showCompleted,setShowCompleted] = useState(false)
  const setStatus = (task,status) => onUpdate(task.listId,task.id,{completed:status==='done',status})
  const taskCard = (task) => <article className="feature-task" key={`${task.listId}-${task.id}`}>
    <label className="feature-task-main"><input type="checkbox" checked={!!task.completed} onChange={()=>onUpdate(task.listId,task.id,{completed:!task.completed})}/><span><strong>{task.title}</strong><small>{task.listName} · {task.dueDate ? formatDueDate(task.dueDate) : 'No due date'}</small></span></label>
    <span className={`priority ${task.priority || 'medium'}`}>{task.priority || 'medium'}</span>
  </article>

  return <section className="feature-workspace">

    {view==='summary' && <div className="feature-content">
      <div className="feature-heading"><div><span className="eyebrow">YOUR DAY AT A GLANCE</span><h2>Here’s what’s on your plate.</h2><p>{new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p></div><div className="summary-score"><b>{completed.length}</b><span>completed</span></div></div>
      <div className="summary-grid">
        <div className="summary-tile"><span>Due today</span><b>{dueToday.length}</b><small>Tasks to get done today</small></div>
        <div className="summary-tile"><span>Overdue</span><b>{overdue.length}</b><small>Worth tackling first</small></div>
        <div className="summary-tile"><span>Coming up</span><b>{upcoming.length}</b><small>Upcoming tasks</small></div>
        <div className="summary-tile"><span>Still to do</span><b>{open.length}</b><small>Across all your lists</small></div>
      </div>
      <div className="feature-columns">
        <div><h3><Clock3 size={17}/> Needs your attention</h3>{[...overdue,...dueToday].length ? [...overdue,...dueToday].map(taskCard) : <p className="empty">Nothing overdue or due today. You're all caught up.</p>}</div>
        <div><h3><CheckCircle2 size={17}/> Coming up next</h3>{upcoming.slice(0,5).length ? upcoming.slice(0,5).map(taskCard) : <p className="empty">No upcoming deadlines. Add a due date to plan ahead.</p>}</div>
      </div>
    </div>}

    {view==='calendar' && <div className="feature-content">
      <div className="feature-heading"><div><span className="eyebrow">PLAN AHEAD</span><h2>Calendar</h2><p>See your tasks by their due dates.</p></div>
        <div className="calendar-controls"><button className="icon" aria-label="Previous month" onClick={()=>setMonth(m=>shiftMonth(m,-1))}><ChevronLeft/></button><b>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button className="icon" aria-label="Next month" onClick={()=>setMonth(m=>shiftMonth(m,1))}><ChevronRight/></button><button className="link" onClick={()=>{setMonth(new Date());setSelectedDate(today)}}>Today</button></div>
      </div>
      <div className="calendar-grid">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><b className="calendar-weekday" key={d}>{d}</b>)}
        {days.map(d=>{const key=dateKey(d), count=all.filter(t=>t.dueDate===key).length;return <button key={key} className={`calendar-day ${d.getMonth()!==month.getMonth()?'muted':''} ${key===selectedDate?'selected':''} ${key===today?'today':''}`} onClick={()=>setSelectedDate(key)}><span>{d.getDate()}</span>{count>0&&<i>{count} {count===1?'task':'tasks'}</i>}</button>})}
      </div>
      <div className="calendar-agenda"><h3>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</h3>{dayTasks.length?dayTasks.map(taskCard):<p className="empty">No tasks due on this day.</p>}</div>
    </div>}

    {view==='board' && <div className="feature-content">
      <div className="feature-heading"><div><span className="eyebrow">MOVE WORK FORWARD</span><h2>Kanban board</h2><p>Move tasks from one stage to the next.</p></div><button className="link" onClick={()=>setShowCompleted(v=>!v)}>{showCompleted?'Show fewer completed':'Show all completed'}</button></div>
      <div className="kanban-grid">
        {[['todo','To do',open.filter(t=>(t.status || 'todo')==='todo')],['in-progress','In progress',open.filter(t=>t.status==='in-progress')],['done','Completed',showCompleted?completed:completed.slice(0,8)]].map(([status,label,items])=><div className="kanban-column" key={status}><h3>{label}<span>{items.length}</span></h3>{items.length===0&&<p className="empty">No tasks here yet.</p>}{items.map(t=><article className="kanban-card" key={`${t.listId}-${t.id}`}><b>{t.title}</b><small>{t.listName}</small>{t.dueDate&&<small>{formatDueDate(t.dueDate)}</small>}<div className="kanban-actions">{status!=='todo'&&<button className="link" onClick={()=>setStatus(t,'todo')}>To do</button>}{status!=='in-progress'&&status!=='done'&&<button className="link" onClick={()=>setStatus(t,'in-progress')}>Start</button>}{status!=='done'&&<button className="link" onClick={()=>setStatus(t,'done')}>Complete</button>}{status==='done'&&<button className="link" onClick={()=>setStatus(t,'todo')}>Reopen</button>}</div></article>)}</div>)}
      </div>
    </div>}

    {view==='analytics' && <div className="feature-content">
      <div className="feature-heading"><div><span className="eyebrow">YOUR PROGRESS</span><h2>Productivity analytics</h2><p>A snapshot of your task activity.</p></div></div>
      <div className="summary-grid analytics-grid"><div className="summary-tile"><span>Total tasks</span><b>{all.length}</b><small>Across {lists.length} lists</small></div><div className="summary-tile"><span>Completed</span><b>{completed.length}</b><small>{all.length?Math.round(completed.length/all.length*100):0}% completion rate</small></div><div className="summary-tile"><span>Open tasks</span><b>{open.length}</b><small>Still in progress</small></div><div className="summary-tile"><span>Overdue</span><b>{overdue.length}</b><small>Need a new plan</small></div></div>
      <div className="analytics-bars"><h3>Tasks by list</h3>{lists.map(list=>{const entries=tasks[list.id]||[], done=entries.filter(t=>t.completed).length, pct=entries.length?Math.round(done/entries.length*100):0;return <div className="analytics-row" key={list.id}><div><b>{list.name}</b><span>{done}/{entries.length} completed</span></div><div className="analytics-track"><i style={{width:`${pct}%`}}/></div><strong>{pct}%</strong></div>})}</div>
      <p className="feature-note">These figures are calculated from the tasks currently returned by your account’s API. Historical trends will need activity data from the backend.</p>
    </div>}

    {view==='recurring' && <div className="feature-content"><div className="feature-heading"><div><span className="eyebrow">AUTOMATE YOUR ROUTINE</span><h2>Recurring tasks</h2><p>Manage the repeat settings attached to your tasks.</p></div><Repeat2 size={26}/></div>{all.filter(t=>t.recurrence && t.recurrence!=='none').length ? all.filter(t=>t.recurrence && t.recurrence!=='none').map(t=><article className="feature-task" key={`${t.listId}-${t.id}`}><div><strong>{t.title}</strong><small>{t.listName} · {t.dueDate ? formatDueDate(t.dueDate) : 'No due date'}</small></div><span className="priority medium">↻ {t.recurrence}</span><button className="link" onClick={()=>onEdit?.(t)}>Edit repeat</button></article>) : <p className="empty">No recurring tasks yet. Choose a repeat schedule when creating or editing a task.</p>}</div>}

    {view==='checklists' && <div className="feature-content"><div className="feature-heading"><div><span className="eyebrow">BREAK IT DOWN</span><h2>Subtasks & checklists</h2><p>Track the smaller steps that move each task forward.</p></div><ListChecks size={26}/></div>{all.filter(t=>t.subtasks?.length).length ? all.filter(t=>t.subtasks?.length).map(t=><article className="checklist-overview" key={`${t.listId}-${t.id}`}><div className="checklist-overview-title"><strong>{t.title}</strong><small>{t.listName} · {t.subtasks.filter(x=>x.completed).length}/{t.subtasks.length} complete</small></div><div className="analytics-track"><i style={{width:`${Math.round(t.subtasks.filter(x=>x.completed).length/t.subtasks.length*100)}%`}}/></div>{t.subtasks.map((sub,i)=><label className="checklist-overview-item" key={sub.id||i}><input type="checkbox" checked={!!sub.completed} onChange={()=>onUpdate(t.listId,t.id,{subtasks:t.subtasks.map((x,j)=>j===i?{...x,completed:!x.completed}:x)})}/><span className={sub.completed?'is-complete':''}>{sub.title}</span></label>)}</article>) : <p className="empty">No checklists yet. Add subtasks when creating or editing a task.</p>}</div>}

    {view==='reminders' && <div className="feature-content"><div className="feature-heading"><div><span className="eyebrow">STAY ON TRACK</span><h2>Smart reminders</h2><p>Get a nudge when tasks need your attention.</p></div></div><div className="summary-grid"><div className="summary-tile"><span>Due today</span><b>{dueToday.length}</b><small>Tasks due today</small></div><div className="summary-tile"><span>Overdue</span><b>{overdue.length}</b><small>Past their due date</small></div><div className="summary-tile"><span>Upcoming</span><b>{upcoming.length}</b><small>Coming up next</small></div></div></div>}

    {view==='reminders' && <div className="reminder-settings"><div><BellRing size={18}/><div><b>Smart reminders</b><small>Get a browser notification for tasks due today or overdue while Priorify is open.</small></div></div><span className="reminder-state">{remindersEnabled?'Browser notifications are enabled':'Browser notifications are optional'}</span><button className="btn ghost" onClick={onEnableReminders} disabled={remindersEnabled}>{remindersEnabled?'Notifications enabled':'Enable browser notifications'}</button></div>}
  </section>
}
