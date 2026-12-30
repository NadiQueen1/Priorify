// PRACTICE ONLY: data is kept in memory and there is no real security. Never deploy this.
import http from 'node:http'
import { randomUUID as id } from 'node:crypto'
const users = [], sessions = {}, lists = [], items = []

http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
  res.setHeader('Access-Control-Allow-Credentials', 'true')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-XSRF-TOKEN')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE')
  const send = (code, data) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(data ?? {})) }
  if (req.method === 'OPTIONS') return send(200)
  let raw = ''; for await (const c of req) raw += c
  let body; try { body = JSON.parse(raw || '{}') } catch { return send(400, { message: 'Invalid data' }) }
  const [, a, b, c, d] = req.url.split('/'), m = req.method
  const sid = req.headers.cookie?.match(/sid=([\w-]+)/)?.[1]
  const user = users.find(u => u.id === sessions[sid])
  const pub = u => ({ id: u.id, name: u.name, email: u.email })
  const start = u => { const s = id(); sessions[s] = u.id; res.setHeader('Set-Cookie', `sid=${s}; HttpOnly; SameSite=Lax; Path=/`); send(200, pub(u)) }
  if (a !== 'api') return send(404, { message: 'Not found' })
  if (b === 'auth') {
    if (c === 'register') {
      if (users.some(u => u.email === body.email)) return send(409, { message: 'An account with this email already exists.' })
      const u = { id: id(), ...body }; users.push(u); return start(u)
    }
    if (c === 'login') {
      const u = users.find(u => u.email === body.email && u.password === body.password)
      return u ? start(u) : send(401, { message: 'Incorrect email or password.' })
    }
    if (c === 'logout') { delete sessions[sid]; return send(200) }
    return user ? send(200, pub(user)) : send(401, { message: 'Not signed in' })
  }
  if (!user) return send(401, { message: 'Not signed in' })
  const mine = lists.filter(l => l.owner === user.id)
  if (b === 'lists') {
    if (!c) {
      if (m === 'GET') return send(200, mine)
      const l = { id: id(), name: body.name, owner: user.id }; lists.push(l); return send(201, l)
    }
    const l = mine.find(l => l.id === c)
    if (!l) return send(404, { message: 'List not found' })
    if (d === 'items') {
      if (m === 'GET') return send(200, items.filter(t => t.listId === c))
      if (typeof body.title !== 'string' || !body.title.trim() || body.title.length > 200) return send(400, { message: 'Task title must be between 1 and 200 characters.' })
      if (body.priority !== undefined && !['low', 'medium', 'high'].includes(body.priority)) return send(400, { message: 'Priority must be low, medium, or high.' })
      if (body.dueDate != null && !isDateKey(body.dueDate)) return send(400, { message: 'Due date must be a valid YYYY-MM-DD date.' })
      if (body.recurrence !== undefined && !['none', 'daily', 'weekly', 'monthly'].includes(body.recurrence)) return send(400, { message: 'Repeat must be none, daily, weekly, or monthly.' })
      if (body.status !== undefined && !['todo', 'in-progress', 'done'].includes(body.status)) return send(400, { message: 'Status must be todo, in-progress, or done.' })
      if (body.subtasks !== undefined && !Array.isArray(body.subtasks)) return send(400, { message: 'Subtasks must be a list.' })
      const t = { id: id(), listId: c, title: body.title.trim(), completed: false, dueDate: body.dueDate ?? null, priority: body.priority ?? 'medium', recurrence: body.recurrence ?? 'none', subtasks: normalizeSubtasks(body.subtasks), status: body.status ?? 'todo' }
      items.push(t); return send(201, t)
    }
    if (m === 'DELETE') {
      lists.splice(lists.indexOf(l), 1)
      for (let i = items.length - 1; i >= 0; i--) if (items[i].listId === c) items.splice(i, 1)
    } else l.name = body.name
    return send(200, l)
  }
  const t = items.find(t => t.id === c && mine.some(l => l.id === t.listId))
  if (!t) return send(404, { message: 'Task not found' })
  if (m === 'DELETE') items.splice(items.indexOf(t), 1)
  else {
    if (body.title !== undefined && (typeof body.title !== 'string' || !body.title.trim() || body.title.length > 200)) return send(400, { message: 'Task title must be between 1 and 200 characters.' })
    if (body.priority !== undefined && !['low', 'medium', 'high'].includes(body.priority)) return send(400, { message: 'Priority must be low, medium, or high.' })
    if (body.dueDate !== undefined && body.dueDate !== null && !isDateKey(body.dueDate)) return send(400, { message: 'Due date must be a valid YYYY-MM-DD date.' })
    if (body.recurrence !== undefined && !['none', 'daily', 'weekly', 'monthly'].includes(body.recurrence)) return send(400, { message: 'Repeat must be none, daily, weekly, or monthly.' })
    if (body.status !== undefined && !['todo', 'in-progress', 'done'].includes(body.status)) return send(400, { message: 'Status must be todo, in-progress, or done.' })
    if (body.subtasks !== undefined && !Array.isArray(body.subtasks)) return send(400, { message: 'Subtasks must be a list.' })
    if (body.title !== undefined) t.title = body.title.trim()
    if (body.completed !== undefined) t.completed = !!body.completed
    if (body.dueDate !== undefined) t.dueDate = body.dueDate
    if (body.priority !== undefined) t.priority = body.priority
    if (body.recurrence !== undefined) t.recurrence = body.recurrence
    if (body.subtasks !== undefined) t.subtasks = normalizeSubtasks(body.subtasks)
    if (body.status !== undefined) t.status = body.status
    if (body.completed !== undefined && body.status === undefined) t.status = t.completed ? 'done' : 'todo'
    if (body.status !== undefined) t.completed = body.status === 'done'
  }
  send(200, t)
}).listen(4000, () => console.log('Practice server on http://localhost:4000'))

function isDateKey(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function normalizeSubtasks(value = []) {
  if (!Array.isArray(value)) return []
  return value.map((item, index) => ({ id: String(item?.id ?? `subtask-${index + 1}`), title: String(item?.title ?? '').trim(), completed: !!item?.completed })).filter(item => item.title)
}
